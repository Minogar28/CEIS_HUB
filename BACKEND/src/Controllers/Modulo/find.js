const repository = require('../../Repositories/Modulo');

const findAll = async (req, res, next) => {
  // #swagger.tags = ['Modulo']
  // #swagger.summary = 'Listar módulos'
  // #swagger.parameters['id_empresa'] = { in: 'query', type: 'integer' }
  // #swagger.parameters['estado'] = { in: 'query', type: 'boolean' }
  // #swagger.parameters['tipo'] = { in: 'query', type: 'string', description: 'item | parent' }
  // #swagger.parameters['parent_id'] = { in: 'query', type: 'integer' }
  // #swagger.responses[200] = { description: 'Lista de módulos' }
  try {
    const data = await repository.findAll(req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

const findById = async (req, res, next) => {
  // #swagger.tags = ['Modulo']
  // #swagger.summary = 'Obtener módulo por id'
  // #swagger.responses[200] = { description: 'Módulo encontrado' }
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
