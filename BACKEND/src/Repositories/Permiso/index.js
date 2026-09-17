const Permiso = require('../../Models/Permiso');

const create = (data) => Permiso.create(data);

const findAll = ({ id_empresa, activo, modulo } = {}) => {
  const where = {};
  if (id_empresa !== undefined) where.id_empresa = id_empresa;
  if (activo !== undefined) where.activo = activo;
  if (modulo !== undefined) where.modulo = modulo;
  return Permiso.findAll({ where });
};

const findById = (id) => Permiso.findByPk(id);

const update = async (id, data) => {
  const registro = await Permiso.findByPk(id);
  if (!registro) return null;
  return registro.update(data);
};

const remove = async (id) => {
  const registro = await Permiso.findByPk(id);
  if (!registro) return null;
  return registro.update({ activo: false });
};

module.exports = { create, findAll, findById, update, remove };
