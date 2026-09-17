const Modulo = require('../../Models/Modulo');

const create = (data) => Modulo.create(data);

const findAll = ({ id_empresa, estado, tipo, parent_id } = {}) => {
  const where = {};
  if (id_empresa !== undefined) where.id_empresa = id_empresa;
  if (estado !== undefined) where.estado = estado;
  if (tipo !== undefined) where.tipo = tipo;
  if (parent_id !== undefined) where.parent_id = parent_id;
  return Modulo.findAll({ where, order: [['orden', 'ASC']] });
};

const findById = (id) => Modulo.findByPk(id);

const update = async (id, data) => {
  const registro = await Modulo.findByPk(id);
  if (!registro) return null;
  return registro.update(data);
};

const remove = async (id) => {
  const registro = await Modulo.findByPk(id);
  if (!registro) return null;
  return registro.update({ estado: false });
};

module.exports = { create, findAll, findById, update, remove };
