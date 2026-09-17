const repository = require('../../Repositories/Rol');

const create = async (req, res, next) => {
  // #swagger.tags = ['Rol']
  // #swagger.summary = 'Crear rol'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/Rol' } } } } */
  // #swagger.responses[201] = { description: 'Rol creado' }
  try {
    const data = await repository.create(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = create;
