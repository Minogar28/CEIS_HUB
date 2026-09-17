const Usuario = require('../../Models/Usuario');

const create = (data) => Usuario.create(data);

const findAll = ({ id_empresa, activo } = {}) => {
  const where = {};
  if (id_empresa !== undefined) where.id_empresa = id_empresa;
  if (activo !== undefined) where.activo = activo;
  return Usuario.findAll({ where });
};

const findById = (id) => Usuario.findByPk(id);

const update = async (id, data) => {
  const registro = await Usuario.findByPk(id);
  if (!registro) return null;
  return registro.update(data);
};

const remove = async (id) => {
  const registro = await Usuario.findByPk(id);
  if (!registro) return null;
  return registro.update({ activo: false });
};

module.exports = { create, findAll, findById, update, remove };
