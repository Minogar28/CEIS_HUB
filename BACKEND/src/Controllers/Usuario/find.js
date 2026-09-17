const repository = require('../../Repositories/Usuario');

const findAll = async (req, res, next) => {
  // #swagger.tags = ['Usuario']
  // #swagger.summary = 'Listar usuarios'
  // #swagger.parameters['id_empresa'] = { in: 'query', type: 'integer' }
  // #swagger.parameters['activo'] = { in: 'query', type: 'boolean' }
  // #swagger.responses[200] = { description: 'Lista de usuarios' }
  try {
    const data = await repository.findAll(req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

const findById = async (req, res, next) => {
  // #swagger.tags = ['Usuario']
  // #swagger.summary = 'Obtener usuario por id'
  // #swagger.responses[200] = { description: 'Usuario encontrado' }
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
