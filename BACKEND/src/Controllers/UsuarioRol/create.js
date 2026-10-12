const repository = require('../../Repositories/UsuarioRol');

const create = async (req, res, next) => {
  // #swagger.tags = ['UsuarioRol']
  // #swagger.summary = 'Asignar rol a usuario'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { usuario_id: 1, rol_id: 1, asignado_por: 1, id_empresa: 1 } } } } */
  // #swagger.responses[201] = { description: 'Rol asignado' }
  try {
    const data = await repository.create(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = create;
