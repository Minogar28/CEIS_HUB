const { Op, literal } = require('sequelize');
const { User, Role, Permission, UserRole, SeedbedTutor } = require('../../Models');
const { searchCondition } = require('../../Shared/pagination');

/** Roles activos (asignación activa) con sus permisos activos (asignación activa). */
const SECURITY_INCLUDE = [
  {
    model: Role,
    as: 'roles',
    required: false,
    where: { isActive: true },
    through: { attributes: [], where: { isActive: true } },
    include: [
      {
        model: Permission,
        as: 'permissions',
        required: false,
        where: { isActive: true },
        through: { attributes: [], where: { isActive: true } },
      },
    ],
  },
  { model: SeedbedTutor, as: 'tutorship', required: false, attributes: ['seedbedId'] },
];

const findForLogin = (identifier, companyId) =>
  User.scope('withPassword').findOne({
    where: {
      companyId,
      [Op.or]: [
        literal(`lower("User"."email") = ${User.sequelize.escape(identifier.toLowerCase())}`),
        literal(`lower("User"."nombre_usuario") = ${User.sequelize.escape(identifier.toLowerCase())}`),
      ],
    },
    include: SECURITY_INCLUDE,
  });

const findByIdWithSecurity = (id, options = {}) =>
  User.findByPk(id, { include: SECURITY_INCLUDE, ...options });

const findById = (id, options = {}) => User.findByPk(id, options);
/** Incluye el hash de la clave: solo para comprobarla. */
const findByIdWithPassword = (id, options = {}) => User.scope('withPassword').findByPk(id, options);

const findByEmail = (email, companyId) =>
  User.findOne({ where: { companyId, [Op.and]: [literal(`lower("User"."email") = ${User.sequelize.escape(email.toLowerCase())}`)] } });

/** ¿Existe otra cuenta (incluso eliminada) con ese correo o usuario? */
const findConflict = async ({ email, username, companyId, excludeId, transaction }) => {
  const conditions = [];
  if (email) conditions.push(literal(`lower("User"."email") = ${User.sequelize.escape(email.toLowerCase())}`));
  if (username) conditions.push(literal(`lower("User"."nombre_usuario") = ${User.sequelize.escape(username.toLowerCase())}`));
  if (!conditions.length) return null;
  return User.findOne({
    paranoid: false,
    where: {
      companyId,
      ...(excludeId ? { id: { [Op.ne]: excludeId } } : {}),
      [Op.or]: conditions,
    },
    attributes: ['id', 'email', 'username'],
    transaction,
  });
};

/** Nombre de usuario libre a partir de una base ('ana.perez' → 'ana.perez2' si ya existe). */
const uniqueUsername = async (base, companyId, options = {}) => {
  const root = (base || 'usuario').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 90) || 'usuario';
  let candidate = root;
  for (let n = 2; await findConflict({ username: candidate, companyId, ...options }); n += 1) candidate = `${root}${n}`;
  return candidate;
};

const SEARCH_COLUMNS = ['User.nombres', 'User.apellidos', 'User.email', 'User.codigo_estudiante', 'User.nombre_usuario'];

/** Listado paginado; el filtro por rol va en subconsulta para no recortar los roles devueltos. */
const list = async ({ companyId, search, status, roleId, order, limit, offset }) => {
  const where = { companyId };
  const and = [];
  if (status === 'active') where.isActive = true;
  if (status === 'inactive') where.isActive = false;
  if (roleId) {
    and.push(
      literal(
        `"User"."id" IN (SELECT usuario_id FROM seguridad.usuario_rol WHERE estado_activo AND rol_id = ${Number(roleId)})`
      )
    );
  }
  const searchWhere = searchCondition(search, SEARCH_COLUMNS);
  if (searchWhere) and.push(searchWhere);
  if (and.length) where[Op.and] = and;

  const { rows, count } = await User.findAndCountAll({
    where,
    order,
    limit,
    offset,
    distinct: true,
    col: 'id',
  });
  if (!rows.length) return { rows, count };

  // Segunda consulta para los roles: evita que LIMIT corte filas del JOIN
  const withRoles = await User.findAll({
    where: { id: rows.map((r) => r.id) },
    include: SECURITY_INCLUDE,
    order,
  });
  return { rows: withRoles, count };
};

const create = (data, options = {}) => User.create(data, options);

const update = (user, data, options = {}) => user.update(data, options);

const softDelete = (user, options = {}) => user.destroy(options);

const touchLastLogin = (id) => User.update({ lastLoginAt: new Date() }, { where: { id } });

/** Sincroniza las asignaciones usuario↔rol con la lista exacta recibida. */
const syncRoles = async (userId, roleIds, { actorId, companyId, transaction }) => {
  await UserRole.destroy({ where: { userId, roleId: { [Op.notIn]: roleIds.length ? roleIds : [0] } }, transaction });
  const existing = await UserRole.findAll({ where: { userId }, transaction });
  const existingIds = new Set(existing.map((r) => r.roleId));
  await UserRole.update({ isActive: true }, { where: { userId, isActive: false }, transaction });
  const toCreate = roleIds.filter((id) => !existingIds.has(id));
  if (toCreate.length) {
    await UserRole.bulkCreate(
      toCreate.map((roleId) => ({ userId, roleId, assignedBy: actorId, companyId, createdBy: actorId })),
      { transaction }
    );
  }
};

/** Roles activos asignados a la cuenta. */
const activeRoleIds = async (userId, options = {}) =>
  (await UserRole.findAll({ where: { userId, isActive: true }, attributes: ['roleId'], ...options })).map((r) => r.roleId);

/** Quita un rol a la cuenta sin tocar los demás. */
const removeRole = (userId, roleId, options = {}) => UserRole.destroy({ where: { userId, roleId }, ...options });

const count = (where) => User.count({ where });

module.exports = {
  findForLogin,
  uniqueUsername,
  activeRoleIds,
  findByIdWithSecurity,
  findById,
  findByIdWithPassword,
  findByEmail,
  findConflict,
  list,
  create,
  update,
  softDelete,
  touchLastLogin,
  syncRoles,
  removeRole,
  count,
};
