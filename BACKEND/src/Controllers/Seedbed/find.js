const service = require('../../Services/Seedbed');

const findAll = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Listar semilleros (público, paginado). Filtros: researchLine, status, search'
  res.json(await service.list(req.valid.query, req.user));
};

const findOne = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Detalle de un semillero por id o slug (público)'
  res.json(await service.get(req.valid.params.idOrSlug, req.user));
};

module.exports = { findAll, findOne };
