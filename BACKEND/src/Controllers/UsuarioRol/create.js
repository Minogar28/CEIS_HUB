const repository = require('../../Repositories/UsuarioRol');

const create = async (req, res, next) => {
  // #swagger.tags = ['UsuarioRol']
  // #swagger.summary = 'Asignar rol a usuario'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UsuarioRol' } } } } */
  // #swagger.responses[201] = { description: 'Rol asignado' }
  try {
    const data = await repository.create(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = create;
