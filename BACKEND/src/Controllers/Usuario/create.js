const repository = require('../../Repositories/Usuario');

const create = async (req, res, next) => {
  // #swagger.tags = ['Usuario']
  // #swagger.summary = 'Crear usuario'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/Usuario' } } } } */
  // #swagger.responses[201] = { description: 'Usuario creado' }
  try {
    const data = await repository.create(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = create;
