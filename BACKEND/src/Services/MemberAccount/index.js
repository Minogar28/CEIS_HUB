const bcrypt = require('bcryptjs');
const config = require('../../Config');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const userRepository = require('../../Repositories/User');
const roleRepository = require('../../Repositories/Role');

const MEMBER_ROLE_SLUG = 'miembro-ceis';

const splitName = (name) => {
  const parts = String(name).trim().split(/\s+/);
  // "Ana María Pérez Gómez" → nombres = las dos primeras palabras si hay cuatro o más
  const cut = parts.length >= 4 ? 2 : 1;
  return { firstName: parts.slice(0, cut).join(' '), lastName: parts.slice(cut).join(' ') };
};

/**
 * Cuenta de un integrante o representante del CEIS. Si ya existe una cuenta con ese correo, se le
 * agrega el rol Miembro CEIS y su clave no se toca. Si no, se crea con el código estudiantil como
 * contraseña inicial y queda marcada para cambiarla en el primer ingreso.
 * Devuelve { userId, created }.
 */
const ensureAccount = async ({ name, email, studentCode }, actor, transaction) => {
  const role = await roleRepository.findBySlug(MEMBER_ROLE_SLUG, actor.companyId, { transaction });
  if (!role) throw new AppError(500, 'Falta el rol Miembro CEIS: ejecuta los seeders.', 'MEMBER_ROLE_MISSING');

  const existing = await userRepository.findConflict({ email, companyId: actor.companyId });
  if (existing) {
    const user = await userRepository.findById(existing.id, { paranoid: false, transaction });
    if (user.deletedAt) await user.restore({ transaction });
    if (!user.isActive) await userRepository.update(user, { isActive: true }, { transaction });
    const current = await userRepository.activeRoleIds(user.id, { transaction });
    if (!current.includes(role.id)) {
      await userRepository.syncRoles(user.id, [...current, role.id], { actorId: actor.id, companyId: actor.companyId, transaction });
    }
    await audit.log({ actor, action: 'users.member_role', entity: 'users', entityId: user.id, transaction });
    return { userId: user.id, created: false };
  }

  const user = await userRepository.create(
    {
      username: await userRepository.uniqueUsername(email.split('@')[0], actor.companyId),
      email,
      passwordHash: await bcrypt.hash(studentCode, config.auth.bcryptRounds),
      mustChangePassword: true,
      ...splitName(name),
      studentCode,
      isActive: true,
      companyId: actor.companyId,
      createdBy: actor.id,
    },
    { transaction }
  );
  await userRepository.syncRoles(user.id, [role.id], { actorId: actor.id, companyId: actor.companyId, transaction });
  await audit.log({ actor, action: 'users.create_member_account', entity: 'users', entityId: user.id, transaction });
  return { userId: user.id, created: true };
};

/** Al crear o editar: con correo y código se asegura la cuenta. Sin código no se puede crear. */
const linkAccount = async (record, actor, transaction) => {
  if (!record.email) return { userId: record.userId ?? null, created: false };
  if (!record.studentCode && !record.userId) {
    throw AppError.validation({ studentCode: 'Escribe el código estudiantil: es la contraseña inicial de su cuenta.' });
  }
  if (record.userId) {
    const linked = await userRepository.findById(record.userId, { transaction });
    if (linked && linked.email.toLowerCase() === record.email.toLowerCase()) return { userId: linked.id, created: false };
  }
  return ensureAccount(record, actor, transaction);
};

module.exports = { MEMBER_ROLE_SLUG, ensureAccount, linkAccount, splitName };
