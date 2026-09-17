const UsuarioRol = require('../../Models/UsuarioRol');

const create = (data) => UsuarioRol.create(data);

const findAll = ({ id_empresa, usuario_id, rol_id, estado_activo } = {}) => {
  const where = {};
  if (id_empresa !== undefined) where.id_empresa = id_empresa;
  if (usuario_id !== undefined) where.usuario_id = usuario_id;
  if (rol_id !== undefined) where.rol_id = rol_id;
  if (estado_activo !== undefined) where.estado_activo = estado_activo;
  return UsuarioRol.findAll({ where });
};

const findById = (id) => UsuarioRol.findByPk(id);

const update = async (id, data) => {
  const registro = await UsuarioRol.findByPk(id);
  if (!registro) return null;
  return registro.update(data);
};

const remove = async (id) => {
  const registro = await UsuarioRol.findByPk(id);
  if (!registro) return null;
  return registro.update({ estado_activo: false });
};

module.exports = { create, findAll, findById, update, remove };
