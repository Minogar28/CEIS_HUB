const Rol = require('../../Models/Rol');

const create = (data) => Rol.create(data);

const findAll = ({ id_empresa, activo } = {}) => {
  const where = {};
  if (id_empresa !== undefined) where.id_empresa = id_empresa;
  if (activo !== undefined) where.activo = activo;
  return Rol.findAll({ where });
};

const findById = (id) => Rol.findByPk(id);

const update = async (id, data) => {
  const registro = await Rol.findByPk(id);
  if (!registro) return null;
  return registro.update(data);
};

const remove = async (id) => {
  const registro = await Rol.findByPk(id);
  if (!registro) return null;
  return registro.update({ activo: false });
};

module.exports = { create, findAll, findById, update, remove };
