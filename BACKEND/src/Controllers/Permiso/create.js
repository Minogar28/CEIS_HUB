const repository = require('../../Repositories/Permiso');

const create = async (req, res, next) => {
  // #swagger.tags = ['Permiso']
  // #swagger.summary = 'Crear permiso'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/Permiso' } } } } */
  // #swagger.responses[201] = { description: 'Permiso creado' }
  try {
    const data = await repository.create(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = create;
