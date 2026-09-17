const repository = require('../../Repositories/UsuarioRol');

const findAll = async (req, res, next) => {
  // #swagger.tags = ['UsuarioRol']
  // #swagger.summary = 'Listar asignaciones usuario-rol'
  // #swagger.parameters['id_empresa'] = { in: 'query', type: 'integer' }
  // #swagger.parameters['usuario_id'] = { in: 'query', type: 'integer' }
  // #swagger.parameters['rol_id'] = { in: 'query', type: 'integer' }
  // #swagger.parameters['estado_activo'] = { in: 'query', type: 'boolean' }
  // #swagger.responses[200] = { description: 'Lista de asignaciones' }
  try {
    const data = await repository.findAll(req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

const findById = async (req, res, next) => {
  // #swagger.tags = ['UsuarioRol']
  // #swagger.summary = 'Obtener asignación por id'
  // #swagger.responses[200] = { description: 'Asignación encontrada' }
  // #swagger.responses[404] = { description: 'No encontrada' }
  try {
    const data = await repository.findById(req.params.id);
    if (!data) return res.status(404).json({ message: 'Registro no encontrado' });
    res.json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = { findAll, findById };
