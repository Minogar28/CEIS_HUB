const service = require('../../Services/News');

const findAll = async (req, res) => {
  // #swagger.tags = ['Noticias']
  // #swagger.summary = 'Listar noticias (público, paginado). Filtros: category, featured, search'
  res.json(await service.list(req.valid.query, req.user));
};

const findOne = async (req, res) => {
  // #swagger.tags = ['Noticias']
  // #swagger.summary = 'Noticia por id o slug (público)'
  res.json(await service.get(req.valid.params.idOrSlug, req.user));
};

const create = async (req, res) => {
  // #swagger.tags = ['Noticias']
  // #swagger.summary = 'Crear una noticia'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.create(req.valid.body, req.user));
};

const update = async (req, res) => {
  // #swagger.tags = ['Noticias']
  // #swagger.summary = 'Editar una noticia'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.update(req.valid.params.id, req.valid.body, req.user));
};

const remove = async (req, res) => {
  // #swagger.tags = ['Noticias']
  // #swagger.summary = 'Eliminar una noticia'
  // #swagger.security = [{ bearerAuth: [] }]
  await service.remove(req.valid.params.id, req.user);
  res.status(204).end();
};

module.exports = { findAll, findOne, create, update, remove };
