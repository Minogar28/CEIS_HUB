const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const slugify = require('../../Shared/slugify');
const { parseListParams, toPaginated } = require('../../Shared/pagination');
const roleRepository = require('../../Repositories/Role');
const permissionRepository = require('../../Repositories/Permission');
const { isRoleManager } = require('../../Shared/authorization');
const { PERMISSIONS: P } = require('../../Shared/permissions');
const { toRoleDto } = require('../../Mappers/security');

const SORTABLE = { name: 'name', slug: 'slug', createdAt: 'createdAt' };

/** Solo sirven en los roles que pueden gestionar roles; en cualquier otro quedarían sin efecto. */
const RESERVED = [P.ROLES_CREATE, P.ROLES_UPDATE, P.ROLES_DELETE];
const MANAGER_SLUGS = ['superadmin', 'admin-ceis'];

const assertRoleManager = (actor) => {
  if (!isRoleManager(actor)) {
    throw AppError.forbidden('Solo el superadministrador y el Administrador CEIS gestionan roles.', 'ROLE_MANAGERS_ONLY');
  }
};

const getOrFail = async (id, actor, options) => {
  const role = await roleRepository.findById(id, actor.companyId, options);
  if (!role) throw AppError.notFound('El rol no existe.');
  return role;
};

/**
 * Traduce claves a ids. Un actor que no es superadmin solo puede conceder permisos
 * que él mismo tiene: evita que alguien con roles.update se otorgue todo. Los que el rol
 * ya tenía se respetan, para poder editarlo sin quitárselos.
 */
const resolvePermissionIds = async (keys, actor, transaction, { slug, current = [] } = {}) => {
  const unique = [...new Set(keys)];
  const permissions = await permissionRepository.findByKeys(unique, { transaction });
  if (permissions.length !== unique.length) {
    throw AppError.badRequest('Alguno de los permisos no existe.', 'PERMISSION_NOT_FOUND', {
      permissions: 'Alguno de los permisos no existe.',
    });
  }
  const added = unique.filter((key) => !current.includes(key));
  if (!MANAGER_SLUGS.includes(slug) && added.some((key) => RESERVED.includes(key))) {
    throw AppError.forbidden('Crear, editar y eliminar roles está reservado a los administradores.', 'PERMISSION_RESERVED');
  }
  if (!actor.isSuperadmin) {
    const foreign = added.filter((key) => !actor.permissions.has(key));
    if (foreign.length) {
      throw AppError.forbidden('No puedes conceder permisos que tu cuenta no tiene.', 'PERMISSION_ESCALATION');
    }
  }
  return permissions.map((p) => p.id);
};

const assertSlugFree = async (slug, actor, excludeId, transaction) => {
  const existing = await roleRepository.findBySlug(slug, actor.companyId, { transaction });
  if (existing && existing.id !== excludeId) {
    throw AppError.conflict('Ya existe un rol con ese nombre.', 'ROLE_EXISTS', { name: 'Ya existe un rol con ese nombre.' });
  }
};

const list = async (query, actor) => {
  const params = parseListParams(query, { sortable: SORTABLE, defaultSort: 'name' });
  const result = await roleRepository.list({ companyId: actor.companyId, ...params });
  return toPaginated(result, params, toRoleDto);
};

const listAll = async (actor) => (await roleRepository.findAll(actor.companyId)).map(toRoleDto);

const get = async (id, actor) => toRoleDto(await getOrFail(id, actor));

const create = async ({ name, description, permissions }, actor) => {
  assertRoleManager(actor);
  const id = await sequelize.transaction(async (transaction) => {
    const slug = slugify(name);
    await assertSlugFree(slug, actor, null, transaction);
    const permissionIds = await resolvePermissionIds(permissions, actor, transaction);
    const role = await roleRepository.create(
      { name, slug, description, isSystem: false, companyId: actor.companyId, createdBy: actor.id },
      { transaction }
    );
    await roleRepository.syncPermissions(role.id, permissionIds, { actorId: actor.id, companyId: actor.companyId, transaction });
    await audit.log({ actor, action: 'roles.create', entity: 'roles', entityId: role.id, metadata: { permissions }, transaction });
    return role.id;
  });
  return toRoleDto(await roleRepository.findById(id, actor.companyId));
};

const update = async (id, payload, actor) => {
  assertRoleManager(actor);
  await sequelize.transaction(async (transaction) => {
    const role = await getOrFail(id, actor, { transaction });
    if (role.slug === 'superadmin' && !actor.isSuperadmin) {
      throw AppError.forbidden('Solo un superadministrador puede modificar este rol.', 'ROLE_PROTECTED');
    }

    const changes = { updatedBy: actor.id };
    if (payload.description !== undefined) changes.description = payload.description;
    // Los roles de sistema conservan su nombre (el slug es contrato con el código)
    if (payload.name !== undefined && !role.isSystem) {
      const slug = slugify(payload.name);
      await assertSlugFree(slug, actor, role.id, transaction);
      Object.assign(changes, { name: payload.name, slug });
    }
    await roleRepository.update(role, changes, { transaction });

    if (payload.permissions) {
      const permissionIds = await resolvePermissionIds(payload.permissions, actor, transaction, { slug: role.slug, current: toRoleDto(role).permissions });
      await roleRepository.syncPermissions(role.id, permissionIds, { actorId: actor.id, companyId: actor.companyId, transaction });
    }
    await audit.log({ actor, action: 'roles.update', entity: 'roles', entityId: role.id, metadata: payload, transaction });
  });
  return toRoleDto(await roleRepository.findById(id, actor.companyId));
};

const remove = async (id, actor) => {
  assertRoleManager(actor);
  await sequelize.transaction(async (transaction) => {
    const role = await getOrFail(id, actor, { transaction });
    if (role.isSystem) throw AppError.forbidden('Los roles del sistema no se pueden eliminar.', 'ROLE_PROTECTED');
    if ((await roleRepository.countUsers(role.id)) > 0) {
      throw AppError.conflict('No se puede eliminar un rol que tiene usuarios asignados.', 'ROLE_IN_USE');
    }
    await roleRepository.destroy(role, { transaction });
    await audit.log({ actor, action: 'roles.delete', entity: 'roles', entityId: role.id, transaction });
  });
};

module.exports = { list, listAll, get, create, update, remove };
