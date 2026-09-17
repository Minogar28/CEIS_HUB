const RolPermiso = require('../../Models/RolPermiso');

const create = (data) => RolPermiso.create(data);

const findAll = ({ id_empresa, rol_id, permiso_id, estado_activo } = {}) => {
  const where = {};
  if (id_empresa !== undefined) where.id_empresa = id_empresa;
  if (rol_id !== undefined) where.rol_id = rol_id;
  if (permiso_id !== undefined) where.permiso_id = permiso_id;
  if (estado_activo !== undefined) where.estado_activo = estado_activo;
  return RolPermiso.findAll({ where });
};

const findById = (id) => RolPermiso.findByPk(id);

const update = async (id, data) => {
  const registro = await RolPermiso.findByPk(id);
  if (!registro) return null;
  return registro.update(data);
};

const remove = async (id) => {
  const registro = await RolPermiso.findByPk(id);
  if (!registro) return null;
  return registro.update({ estado_activo: false });
};

module.exports = { create, findAll, findById, update, remove };
