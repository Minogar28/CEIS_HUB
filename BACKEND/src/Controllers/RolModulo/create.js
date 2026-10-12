const repository = require('../../Repositories/RolModulo');

const create = async (req, res, next) => {
  // #swagger.tags = ['RolModulo']
  // #swagger.summary = 'Asignar módulo a rol'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { rol_id: 1, modulo_id: 1, id_empresa: 1 } } } } */
  // #swagger.responses[201] = { description: 'Módulo asignado' }
  try {
    const data = await repository.create(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = create;
