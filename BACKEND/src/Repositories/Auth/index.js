const { Op } = require('sequelize');
const { Usuario, Rol, Permiso, UsuarioRol } = require('../../Models');

/*
 * Contexto de seguridad del usuario: roles activos (vía asignaciones activas
 * en usuario_rol) con los permisos activos de cada rol (vía rol_permiso).
 */
const INCLUDE_SEGURIDAD = {
  model: Rol,
  as: 'roles',
  where: { activo: true },
  required: false,
  attributes: ['id', 'nombre', 'descripcion'],
  through: { where: { estado_activo: true }, attributes: [] },
  include: [
    {
      model: Permiso,
      as: 'permisos',
      where: { activo: true },
      required: false,
      attributes: ['id', 'nombre', 'codigo', 'modulo'],
      through: { where: { estado_activo: true }, attributes: [] },
    },
  ],
};

/** Busca por email o nombre de usuario, con roles y permisos activos incluidos. */
const findByIdentifier = (identifier) =>
  Usuario.findOne({
    where: {
      [Op.or]: [{ email: identifier }, { nombre_usuario: identifier }],
    },
    include: [INCLUDE_SEGURIDAD],
  });

/** Usuario por PK con el mismo contexto de seguridad. */
const findByIdWithSeguridad = (id) =>
  Usuario.findByPk(id, { include: [INCLUDE_SEGURIDAD] });

/** Primer usuario que choque con email o nombre_usuario (para 409 en registro). */
const findDuplicado = (email, nombreUsuario) =>
  Usuario.findOne({
    where: {
      [Op.or]: [{ email }, { nombre_usuario: nombreUsuario }],
    },
    attributes: ['id'],
  });

const create = (data) => Usuario.create(data);

/** Asigna un rol al usuario en la pivote usuario_rol. */
const asignarRol = ({ usuario_id, rol_id, asignado_por = null, id_empresa }) =>
  UsuarioRol.create({ usuario_id, rol_id, asignado_por, id_empresa });

/** Rol activo por id (validación previa a la asignación). */
const findRolActivo = (id) => Rol.findOne({ where: { id, activo: true } });

const marcarUltimoAcceso = (id) =>
  Usuario.update({ ultimo_acceso: new Date() }, { where: { id } });

module.exports = {
  findByIdentifier,
  findByIdWithSeguridad,
  findDuplicado,
  create,
  asignarRol,
  findRolActivo,
  marcarUltimoAcceso,
};
