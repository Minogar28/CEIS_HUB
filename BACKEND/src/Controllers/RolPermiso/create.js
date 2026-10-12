const repository = require('../../Repositories/RolPermiso');

const create = async (req, res, next) => {
  // #swagger.tags = ['RolPermiso']
  // #swagger.summary = 'Asignar permiso a rol'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { rol_id: 1, permiso_id: 1, id_empresa: 1 } } } } */
  // #swagger.responses[201] = { description: 'Permiso asignado' }
  try {
    const data = await repository.create(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = create;
