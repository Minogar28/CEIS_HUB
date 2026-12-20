const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const config = require('../../Config');
const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const { parseListParams, toPaginated, isFilterSet } = require('../../Shared/pagination');
const { hasPermission, isRoleManager } = require('../../Shared/authorization');
const { PERMISSIONS } = require('../../Shared/permissions');
const userRepository = require('../../Repositories/User');
const roleRepository = require('../../Repositories/Role');
const { toUserAccountDto, isSuperadmin } = require('../../Mappers/security');
const logger = require('../../Shared/logger');
const authService = require('../Auth');
const media = require('../MediaFile');

const SORTABLE = {
  name: 'firstName',
  firstName: 'firstName',
  lastName: 'lastName',
  email: 'email',
  studentCode: 'studentCode',
  status: 'isActive',
  lastLoginAt: 'lastLoginAt',
  createdAt: 'createdAt',
};

const EMAIL_TAKEN = () =>
  AppError.conflict('Ya existe una cuenta con ese correo.', 'EMAIL_TAKEN', { email: 'Ya existe una cuenta con ese correo.' });

/** Cuentas de administración: quien tiene permisos de usuarios no debe poder tomarlas ni desactivarlas. */
const isAdminAccount = (user) => (user.roles || []).some((r) => r.slug === 'admin-ceis');

/**
 * Una cuenta superadmin o Administrador CEIS solo la modifica, desactiva o elimina un superadmin
 * (cambiarle el correo permitiría tomarla con «Olvidé mi clave»). Cada quien puede editar la suya.
 */
const assertCanManage = (user, actor, verb) => {
  if (actor.isSuperadmin) return;
  if (isSuperadmin(user)) {
    throw AppError.forbidden(`Solo un superadministrador puede ${verb} esta cuenta.`, 'SUPERADMIN_PROTECTED');
  }
  if (isAdminAccount(user) && user.id !== actor.id) {
    throw AppError.forbidden(`Solo un superadministrador puede ${verb} la cuenta de un administrador.`, 'ADMIN_PROTECTED');
  }
};

const getOrFail = async (id, actor) => {
  const user = await userRepository.findByIdWithSecurity(id);
  if (!user || user.companyId !== actor.companyId) throw AppError.notFound('El usuario no existe.');
  return user;
};

/**
 * Valida los roles a asignar:
 * - el actor necesita users.assign_roles;
 * - solo un superadmin puede otorgar el rol superadmin, y solo un administrador el de Administrador CEIS
 *   (evita escalada de privilegios).
 */
const resolveRoles = async (roleIds, actor, transaction) => {
  if (!hasPermission(actor, PERMISSIONS.USERS_ASSIGN_ROLES)) {
    throw AppError.forbidden('No tienes permiso para asignar roles.');
  }
  const unique = [...new Set(roleIds)];
  const roles = await roleRepository.findByIds(unique, actor.companyId, { transaction });
  if (roles.length !== unique.length) {
    throw AppError.badRequest('Alguno de los roles no existe o está inactivo.', 'ROLE_NOT_FOUND', {
      roleIds: 'Alguno de los roles no existe.',
    });
  }
  if (!actor.isSuperadmin && roles.some((r) => r.slug === 'superadmin')) {
    throw AppError.forbidden('Solo un superadministrador puede otorgar ese rol.', 'SUPERADMIN_PROTECTED');
  }
  if (!isRoleManager(actor) && roles.some((r) => r.slug === 'admin-ceis')) {
    throw AppError.forbidden('Solo un administrador puede otorgar ese rol.', 'ROLE_MANAGERS_ONLY');
  }
  return roles;
};

const list = async (query, actor) => {
  const params = parseListParams(query, { sortable: SORTABLE, defaultSort: 'firstName' });
  const result = await userRepository.list({
    companyId: actor.companyId,
    search: params.search,
    status: isFilterSet(query.status) ? query.status : undefined,
    roleId: isFilterSet(query.roleId) ? query.roleId : undefined,
    order: params.order,
    limit: params.limit,
    offset: params.offset,
  });
  return toPaginated(result, params, toUserAccountDto);
};

const get = async (id, actor) => toUserAccountDto(await getOrFail(id, actor));

const create = async (payload, actor) => {
  if (await userRepository.findConflict({ email: payload.email, companyId: actor.companyId })) throw EMAIL_TAKEN();
  if (payload.username && (await userRepository.findConflict({ username: payload.username, companyId: actor.companyId }))) {
    throw AppError.conflict('Ese nombre de usuario ya está en uso.', 'USERNAME_TAKEN', { username: 'Ese nombre de usuario ya está en uso.' });
  }
  const username = payload.username || (await userRepository.uniqueUsername(payload.email.split('@')[0], actor.companyId));

  const id = await sequelize.transaction(async (transaction) => {
    let roleIds = payload.roleIds || [];
    if (roleIds.length) {
      await resolveRoles(roleIds, actor, transaction);
    } else {
      const fallback = await roleRepository.findBySlug('estudiante', actor.companyId, { transaction });
      roleIds = fallback ? [fallback.id] : [];
    }

    // Sin contraseña: se genera una aleatoria y el usuario usa "olvidé mi contraseña"
    const password = payload.password || crypto.randomBytes(24).toString('base64url');
    const user = await userRepository.create(
      {
        username,
        email: payload.email,
        passwordHash: await bcrypt.hash(password, config.auth.bcryptRounds),
        firstName: payload.firstName,
        lastName: payload.lastName,
        studentCode: payload.studentCode || null,
        semester: payload.semester || null,
        documentType: payload.documentType || '',
        documentNumber: payload.documentNumber || '',
        phone: payload.phone || '',
        birthDate: payload.birthDate || null,
        isActive: payload.status !== 'inactive',
        companyId: actor.companyId,
        createdBy: actor.id,
      },
      { transaction }
    );
    await userRepository.syncRoles(user.id, roleIds, { actorId: actor.id, companyId: actor.companyId, transaction });
    await audit.log({ actor, action: 'users.create', entity: 'users', entityId: user.id, transaction });
    return user.id;
  });

  const created = await userRepository.findByIdWithSecurity(id);
  if (!payload.password && created.isActive) {
    // El fallo del correo no deshace la cuenta: el admin puede pedir "olvidé mi contraseña"
    await authService.sendAccountInvitation(created).catch((error) =>
      logger.error(`No se pudo enviar la invitación a ${created.email}: ${error.message}`)
    );
  }
  return toUserAccountDto(created);
};

const update = async (id, payload, actor) => {
  const user = await getOrFail(id, actor);
  const targetIsSuperadmin = isSuperadmin(user);
  assertCanManage(user, actor, 'modificar');
  if (payload.email && (await userRepository.findConflict({ email: payload.email, companyId: actor.companyId, excludeId: user.id }))) {
    throw EMAIL_TAKEN();
  }

  await sequelize.transaction(async (transaction) => {
    if (payload.roleIds) {
      const roles = await resolveRoles(payload.roleIds, actor, transaction);
      if (targetIsSuperadmin && !roles.some((r) => r.slug === 'superadmin')) {
        throw AppError.forbidden(
          'No se puede retirar el rol de superadministrador a esta cuenta.',
          'SUPERADMIN_PROTECTED'
        );
      }
      await userRepository.syncRoles(user.id, roles.map((r) => r.id), {
        actorId: actor.id,
        companyId: actor.companyId,
        transaction,
      });
    }

    if (payload.status === 'inactive' && user.id === actor.id) {
      throw AppError.badRequest('No puedes desactivar tu propia cuenta.', 'SELF_DEACTIVATION');
    }

    const changes = {};
    for (const key of ['firstName', 'lastName', 'email', 'studentCode', 'semester', 'documentType', 'documentNumber', 'phone', 'birthDate']) {
      if (payload[key] !== undefined) changes[key] = payload[key];
    }
    if (payload.status) changes.isActive = payload.status !== 'inactive';
    changes.updatedBy = actor.id;

    await userRepository.update(user, changes, { transaction });
    await audit.log({
      actor,
      action: 'users.update',
      entity: 'users',
      entityId: user.id,
      metadata: { fields: Object.keys(payload) },
      transaction,
    });
  });

  return toUserAccountDto(await userRepository.findByIdWithSecurity(user.id));
};

const remove = async (id, actor) => {
  const user = await getOrFail(id, actor);
  if (isSuperadmin(user)) {
    throw AppError.forbidden('La cuenta de superadministrador no se puede eliminar.', 'SUPERADMIN_PROTECTED');
  }
  if (user.id === actor.id) throw AppError.badRequest('No puedes eliminar tu propia cuenta.', 'SELF_DELETE');
  assertCanManage(user, actor, 'eliminar');

  await sequelize.transaction(async (transaction) => {
    // La foto es pública: no debe sobrevivir a la cuenta
    const avatar = user.avatarUrl;
    await userRepository.update(user, { avatarUrl: null }, { transaction });
    await media.releaseImages([avatar], [], transaction);
    await userRepository.softDelete(user, { transaction });
    await audit.log({ actor, action: 'users.delete', entity: 'users', entityId: user.id, transaction });
  });
};

module.exports = { list, get, create, update, remove };
