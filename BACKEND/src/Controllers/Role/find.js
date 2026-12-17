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

module.exports = { findAll, findById };

module.exports.findAllUnpaginated = async (req, res) => {
  // #swagger.tags = ['Roles']
  // #swagger.summary = 'Todos los roles activos, sin paginar (para selects)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.listAll(req.user));
};
