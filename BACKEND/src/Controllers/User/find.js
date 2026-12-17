const service = require('../../Services/User');

const findAll = async (req, res) => {
  // #swagger.tags = ['Users']
  // #swagger.summary = 'Listar usuarios (paginado). Filtros: status, roleId, search'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.list(req.valid.query, req.user));
};

const findById = async (req, res) => {
  // #swagger.tags = ['Users']
  // #swagger.summary = 'Obtener usuario'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.get(req.valid.params.id, req.user));
};

module.exports = { findAll, findById };
