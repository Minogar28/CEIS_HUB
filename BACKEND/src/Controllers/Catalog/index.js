const service = require('../../Services/Catalog');

const listAll = async (req, res) => {
  // #swagger.tags = ['Catálogos']
  // #swagger.summary = 'Áreas, líneas de investigación, categorías y tipos, agrupados por catálogo'
  res.json(await service.listAll(req.user));
};

const list = async (req, res) => {
  // #swagger.tags = ['Catálogos']
  // #swagger.summary = 'Entradas de un catálogo con cuántos registros usan cada una (settings.read)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.list(req.valid.params.type, req.user));
};

const create = async (req, res) => {
  // #swagger.tags = ['Catálogos']
  // #swagger.summary = 'Crear una entrada (settings.update)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.create(req.valid.params.type, req.valid.body, req.user));
};

const update = async (req, res) => {
  // #swagger.tags = ['Catálogos']
  // #swagger.summary = 'Renombrar, cambiar color u orden; los registros que la usan se actualizan (settings.update)'
  // #swagger.security = [{ bearerAuth: [] }]
  const { type, id } = req.valid.params;
  res.json(await service.update(type, id, req.valid.body, req.user));
};

const remove = async (req, res) => {
  // #swagger.tags = ['Catálogos']
  // #swagger.summary = 'Borrar una entrada que nadie usa (settings.update)'
  // #swagger.security = [{ bearerAuth: [] }]
  const { type, id } = req.valid.params;
  await service.remove(type, id, req.user);
  res.status(204).end();
};

module.exports = { listAll, list, create, update, remove };
