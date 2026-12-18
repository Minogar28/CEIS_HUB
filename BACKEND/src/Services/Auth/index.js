const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const config = require('../../Config');
const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const mail = require('../../Integrations/mail');
const userRepository = require('../../Repositories/User');
const roleRepository = require('../../Repositories/Role');
const passwordResetRepository = require('../../Repositories/PasswordReset');
const sessions = require('../Session');
const { findMembership } = require('../BoardPeriod/membership');
const { toAuthUserDto, isSuperadmin } = require('../../Mappers/security');

const DEFAULT_ROLE_SLUG = 'estudiante';
const INVALID_CREDENTIALS = 'Correo o contraseña incorrectos.';

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

/** La cuenta con sus permisos y, si lo tiene, su cargo vigente en el CEIS. */
const toSessionUser = async (user) => ({ ...toAuthUserDto(user), ceisMembership: await findMembership(user) });

/** Usuario para el cuerpo de la respuesta y credenciales para las cookies (las pone el controller). */
const startSession = async (user) => ({ user: await toSessionUser(user), credentials: await sessions.open(user) });

/**
 * Principal que usan middlewares y services para autorizar.
 * Se reconstruye desde la BD en cada petición: un permiso revocado deja de valer al instante.
 */
const loadPrincipal = async (userId) => {
  const user = await userRepository.findByIdWithSecurity(userId);
  if (!user || !user.isActive) return null;
  const dto = toAuthUserDto(user);
  return {
    id: user.id,
    companyId: user.companyId,
    name: dto.name,
    email: user.email,
    isSuperadmin: isSuperadmin(user),
    permissions: new Set(dto.permissions),
    roleSlugs: dto.roles.map((r) => r.slug),
    tutoredSeedbedId: user.tutorship ? user.tutorship.seedbedId : null,
  };
};

/** Mismo coste de bcrypt aunque el usuario no exista: evita enumerar cuentas por tiempo. */
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', 4);

const login = async ({ email, password }) => {
  const user = await userRepository.findForLogin(email, config.companyId);
  const valid = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);

  if (!user || !valid) throw new AppError(401, INVALID_CREDENTIALS, 'INVALID_CREDENTIALS');
  if (!user.isActive) {
    throw AppError.forbidden('Tu cuenta está inactiva. Contacta al consejo estudiantil.', 'ACCOUNT_INACTIVE');
  }

  await userRepository.touchLastLogin(user.id);
  await audit.log({ actor: user, action: 'auth.login', entity: 'users', entityId: user.id });
  return startSession(user);
};

const assertEmailDomain = (email) => {
  const domain = config.auth.registerEmailDomain;
  if (domain && !email.endsWith(`@${domain.replace(/^@/, '')}`)) {
    throw AppError.validation(
      { email: `Debes usar tu correo institucional (@${domain.replace(/^@/, '')})` },
      'El correo no pertenece al dominio institucional.'
    );
  }
};

const register = async ({ firstName, lastName, email, studentCode, semester, password }) => {
  assertEmailDomain(email);
  const conflict = await userRepository.findConflict({ email, companyId: config.companyId });
  if (conflict) {
    throw AppError.conflict('Ya existe una cuenta con ese correo.', 'EMAIL_TAKEN', {
      email: 'Ya existe una cuenta con ese correo institucional.',
    });
  }

  const defaultRole = await roleRepository.findBySlug(DEFAULT_ROLE_SLUG, config.companyId);
  if (!defaultRole) throw new AppError(500, 'No se pudo asignar el rol por defecto.', 'DEFAULT_ROLE_MISSING');

  const userId = await sequelize.transaction(async (transaction) => {
    const username = await userRepository.uniqueUsername(email.split('@')[0], config.companyId);
    const user = await userRepository.create(
      {
        username,
        email,
        passwordHash: await bcrypt.hash(password, config.auth.bcryptRounds),
        firstName,
        lastName,
        studentCode,
        semester,
        isActive: true,
        companyId: config.companyId,
      },
      { transaction }
    );
    await userRepository.syncRoles(user.id, [defaultRole.id], {
      actorId: user.id,
      companyId: config.companyId,
      transaction,
    });
    await audit.log({ actor: user, action: 'auth.register', entity: 'users', entityId: user.id, transaction });
    return user.id;
  });

  const user = await userRepository.findByIdWithSecurity(userId);
  return startSession(user);
};

const me = async (principal) => {
  const user = await userRepository.findByIdWithSecurity(principal.id);
  if (!user) throw AppError.unauthorized();
  return toSessionUser(user);
};

const FORGOT_MESSAGE = 'Si el correo corresponde a una cuenta registrada, recibirás las instrucciones.';

/** Emite un token de un solo uso (invalida los anteriores) y envía el enlace por correo. */
const sendPasswordLink = async (user, { subject, intro, ttlMinutes = config.auth.passwordResetTtlMinutes }) => {
  const token = crypto.randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);
  await sequelize.transaction(async (transaction) => {
    await passwordResetRepository.invalidateForUser(user.id, { transaction });
    await passwordResetRepository.create({ userId: user.id, tokenHash: hashToken(token), expiresAt }, { transaction });
  });
  const link = `${config.mail.appUrl}/restablecer-clave?token=${encodeURIComponent(token)}`;
  await mail.send({
    to: user.email,
    subject,
    text: `Hola ${user.firstName || ''},\n\n${intro}\n${link}\n\nEl enlace vence en ${ttlMinutes} minutos.`,
  });
};

/** Siempre responde igual, exista o no la cuenta (no permite enumerar correos). */
const forgotPassword = async ({ email }) => {
  const user = await userRepository.findByEmail(email, config.companyId);
  if (user && user.isActive) {
    await sendPasswordLink(user, {
      subject: 'Restablece tu contraseña de CEIS HUB',
      intro: 'Para crear una nueva contraseña entra al siguiente enlace (si no lo solicitaste, ignora este correo):',
    });
  }
  return { message: FORGOT_MESSAGE };
};

/** Cuenta creada desde el panel sin contraseña: invitación para definirla (vale 72 h). */
const sendAccountInvitation = (user) =>
  sendPasswordLink(user, {
    subject: 'Tu cuenta de CEIS HUB está lista',
    intro: 'Se creó una cuenta para ti en CEIS HUB. Define tu contraseña en el siguiente enlace:',
    ttlMinutes: 72 * 60,
  });

const resetPassword = async ({ token, password }) => {
  const reset = await passwordResetRepository.findValidByHash(hashToken(token));
  if (!reset) {
    throw AppError.badRequest('El enlace de restablecimiento no es válido o expiró.', 'INVALID_TOKEN');
  }
  await sequelize.transaction(async (transaction) => {
    const user = await userRepository.findById(reset.userId, { transaction });
    if (!user) throw AppError.badRequest('El enlace de restablecimiento no es válido o expiró.', 'INVALID_TOKEN');
    await userRepository.update(user, { passwordHash: await bcrypt.hash(password, config.auth.bcryptRounds), mustChangePassword: false }, { transaction });
    await passwordResetRepository.invalidateForUser(user.id, { transaction });
    // Si alguien más tenía la cuenta abierta, deja de tenerla
    await sessions.closeAll(user.id, { transaction });
    await audit.log({ actor: user, action: 'auth.reset_password', entity: 'users', entityId: user.id, transaction });
  });
  return { message: 'Tu contraseña fue restablecida correctamente.' };
};

/**
 * Cambio con la sesión abierta. Cierra las demás sesiones y abre una nueva para este navegador.
 * Una clave actual errónea es 422 y no 401: el cliente entendería que venció la sesión.
 */
const changePassword = async ({ currentPassword, password }, actor) => {
  const user = await sequelize.transaction(async (transaction) => {
    const found = await userRepository.findByIdWithPassword(actor.id, { transaction, lock: transaction.LOCK.UPDATE });
    if (!found) throw AppError.unauthorized();
    if (!(await bcrypt.compare(currentPassword, found.passwordHash))) {
      throw AppError.validation({ currentPassword: 'La contraseña actual no es correcta' }, 'La contraseña actual no es correcta.');
    }
    if (currentPassword === password) {
      throw AppError.validation({ password: 'Debe ser distinta de la actual' }, 'La contraseña nueva debe ser distinta de la actual.');
    }
    await userRepository.update(found, { passwordHash: await bcrypt.hash(password, config.auth.bcryptRounds), mustChangePassword: false }, { transaction });
    await passwordResetRepository.invalidateForUser(found.id, { transaction });
    await sessions.closeAll(found.id, { transaction });
    await audit.log({ actor, action: 'auth.change_password', entity: 'users', entityId: found.id, transaction });
    return found;
  });
  return sessions.open(user);
};

module.exports = { login, register, me, forgotPassword, resetPassword, changePassword, loadPrincipal, hashToken, sendAccountInvitation };
