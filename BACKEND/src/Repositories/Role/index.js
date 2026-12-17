const { Op, literal } = require('sequelize');
const { Role, Permission, RolePermission, UserRole } = require('../../Models');
const { searchCondition } = require('../../Shared/pagination');

const PERMISSIONS_INCLUDE = {
  model: Permission,
  as: 'permissions',
  required: false,
  where: { isActive: true },
  through: { attributes: [], where: { isActive: true } },
};

/** Cantidad de usuarios (no eliminados) con el rol asignado y activo. */
const USERS_COUNT = [
  literal(`(SELECT count(*) FROM seguridad.usuario_rol ur
             JOIN seguridad.usuarios u ON u.id = ur.usuario_id AND u.fecha_eliminacion IS NULL
            WHERE ur.rol_id = "Role"."id" AND ur.estado_activo)`),
  'usersCount',
];

const withCount = { include: [[...USERS_COUNT]] };

const list = async ({ companyId, search, order, limit, offset }) => {
  const where = { companyId };
  const searchWhere = searchCondition(search, ['Role.nombre', 'Role.slug', 'Role.descripcion']);
  if (searchWhere) Object.assign(where, searchWhere);

  const { rows, count } = await Role.findAndCountAll({ where, order, limit, offset, attributes: withCount });
  if (!rows.length) return { rows, count };
  const full = await Role.findAll({
    where: { id: rows.map((r) => r.id) },
    include: [PERMISSIONS_INCLUDE],
    attributes: withCount,
    order,
  });
  return { rows: full, count };
};

const findAll = (companyId) =>
  Role.findAll({
    where: { companyId, isActive: true },
    include: [PERMISSIONS_INCLUDE],
    attributes: withCount,
    order: [['name', 'ASC']],
  });

const findById = (id, companyId, options = {}) =>
  Role.findOne({ where: { id, companyId }, include: [PERMISSIONS_INCLUDE], attributes: withCount, ...options });

const findByIds = (ids, companyId, options = {}) =>
  Role.findAll({ where: { id: { [Op.in]: ids }, companyId, isActive: true }, ...options });

const findBySlug = (slug, companyId, options = {}) => Role.findOne({ where: { slug, companyId }, ...options });

const create = (data, options) => Role.create(data, options);
const update = (role, data, options) => role.update(data, options);
const destroy = (role, options) => role.destroy(options);

const countUsers = (roleId) => UserRole.count({ where: { roleId, isActive: true } });

/** Sincroniza rol↔permiso con la lista exacta de ids de permiso. */
const syncPermissions = async (roleId, permissionIds, { actorId, companyId, transaction }) => {
  await RolePermission.destroy({
    where: { roleId, permissionId: { [Op.notIn]: permissionIds.length ? permissionIds : [0] } },
    transaction,
  });
  const existing = await RolePermission.findAll({ where: { roleId }, transaction });
  const existingIds = new Set(existing.map((r) => r.permissionId));
  await RolePermission.update({ isActive: true }, { where: { roleId, isActive: false }, transaction });
  const toCreate = permissionIds.filter((id) => !existingIds.has(id));
  if (toCreate.length) {
    await RolePermission.bulkCreate(
      toCreate.map((permissionId) => ({ roleId, permissionId, companyId, createdBy: actorId })),
      { transaction }
    );
  }
};

module.exports = { list, findAll, findById, findByIds, findBySlug, create, update, destroy, countUsers, syncPermissions };
