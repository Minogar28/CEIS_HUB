const repository = require('../../Repositories/RolModulo');

const create = async (req, res, next) => {
  // #swagger.tags = ['RolModulo']
  // #swagger.summary = 'Asignar módulo a rol'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/RolModulo' } } } } */
  // #swagger.responses[201] = { description: 'Módulo asignado' }
  try {
    const data = await repository.create(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = create;
