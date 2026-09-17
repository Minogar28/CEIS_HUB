const RolModulo = require('../../Models/RolModulo');

const create = (data) => RolModulo.create(data);

const findAll = ({ id_empresa, rol_id, modulo_id, estado_activo } = {}) => {
  const where = {};
  if (id_empresa !== undefined) where.id_empresa = id_empresa;
  if (rol_id !== undefined) where.rol_id = rol_id;
  if (modulo_id !== undefined) where.modulo_id = modulo_id;
  if (estado_activo !== undefined) where.estado_activo = estado_activo;
  return RolModulo.findAll({ where });
};

const findById = (id) => RolModulo.findByPk(id);

const update = async (id, data) => {
  const registro = await RolModulo.findByPk(id);
  if (!registro) return null;
  return registro.update(data);
};

const remove = async (id) => {
  const registro = await RolModulo.findByPk(id);
  if (!registro) return null;
  return registro.update({ estado_activo: false });
};

module.exports = { create, findAll, findById, update, remove };
