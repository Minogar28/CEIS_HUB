const service = require('../../Services/Role');

const findAll = async (req, res) => {
  // #swagger.tags = ['Roles']
  // #swagger.summary = 'Listar roles (paginado)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.list(req.valid.query, req.user));
};

const findById = async (req, res) => {
  // #swagger.tags = ['Roles']
  // #swagger.summary = 'Obtener rol'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.get(req.valid.params.id, req.user));
};


const findAllUnpaginated = async (req, res) => {
  // #swagger.tags = ['Roles']
  // #swagger.summary = 'Todos los roles activos, sin paginar (para selects)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.listAll(req.user));
};

const create = async (req, res) => {
  // #swagger.tags = ['Roles']
  // #swagger.summary = 'Crear rol'
  // #swagger.security = [{ bearerAuth: [] }]
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { name: 'Editor', description: 'Publica noticias', permissions: ['news.read', 'news.create'] } } } } */
  res.status(201).json(await service.create(req.valid.body, req.user));
};

const update = async (req, res) => {
  // #swagger.tags = ['Roles']
  // #swagger.summary = 'Editar rol (los de sistema no cambian de nombre)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.update(req.valid.params.id, req.valid.body, req.user));
};

const remove = async (req, res) => {
  // #swagger.tags = ['Roles']
  // #swagger.summary = 'Eliminar rol. 403 si es de sistema, 409 si tiene usuarios'
  // #swagger.security = [{ bearerAuth: [] }]
  await service.remove(req.valid.params.id, req.user);
  res.status(204).end();
};

module.exports = {
  findAll,
  findById,
  findAllUnpaginated,
  create,
  update,
  remove,
};
