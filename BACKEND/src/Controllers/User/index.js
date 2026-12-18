const service = require('../../Services/User');

const findAll = async (req, res) => {
  // #swagger.tags = ['Usuarios']
  // #swagger.summary = 'Listar usuarios (paginado). Filtros: status, roleId, search'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.list(req.valid.query, req.user));
};

const findById = async (req, res) => {
  // #swagger.tags = ['Usuarios']
  // #swagger.summary = 'Obtener usuario'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.get(req.valid.params.id, req.user));
};

const create = async (req, res) => {
  // #swagger.tags = ['Usuarios']
  // #swagger.summary = 'Crear usuario (roleIds requiere users.assign_roles)'
  // #swagger.security = [{ bearerAuth: [] }]
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { firstName: 'Juan', lastName: 'Pérez', email: 'jperez@unicartagena.edu.co', studentCode: '0222010001', semester: 3, roleIds: ['3'], status: 'active' } } } } */
  res.status(201).json(await service.create(req.valid.body, req.user));
};

const update = async (req, res) => {
  // #swagger.tags = ['Usuarios']
  // #swagger.summary = 'Editar usuario (parcial)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.update(req.valid.params.id, req.valid.body, req.user));
};

const remove = async (req, res) => {
  // #swagger.tags = ['Usuarios']
  // #swagger.summary = 'Eliminar usuario (borrado lógico). 403 si es superadmin'
  // #swagger.security = [{ bearerAuth: [] }]
  await service.remove(req.valid.params.id, req.user);
  res.status(204).end();
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
