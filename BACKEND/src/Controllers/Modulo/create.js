const repository = require('../../Repositories/Modulo');

const create = async (req, res, next) => {
  // #swagger.tags = ['Modulo']
  // #swagger.summary = 'Crear módulo'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/Modulo' } } } } */
  // #swagger.responses[201] = { description: 'Módulo creado' }
  try {
    const data = await repository.create(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = create;
