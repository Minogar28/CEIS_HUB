const repository = require('../../Repositories/Permiso');

const findAll = async (req, res, next) => {
  // #swagger.tags = ['Permiso']
  // #swagger.summary = 'Listar permisos'
  // #swagger.parameters['id_empresa'] = { in: 'query', type: 'integer' }
  // #swagger.parameters['activo'] = { in: 'query', type: 'boolean' }
  // #swagger.parameters['modulo'] = { in: 'query', type: 'string' }
  // #swagger.responses[200] = { description: 'Lista de permisos' }
  try {
    const data = await repository.findAll(req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

const findById = async (req, res, next) => {
  // #swagger.tags = ['Permiso']
  // #swagger.summary = 'Obtener permiso por id'
  // #swagger.responses[200] = { description: 'Permiso encontrado' }
  // #swagger.responses[404] = { description: 'No encontrado' }
  try {
    const data = await repository.findById(req.params.id);
    if (!data) return res.status(404).json({ message: 'Registro no encontrado' });
    res.json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = { findAll, findById };
