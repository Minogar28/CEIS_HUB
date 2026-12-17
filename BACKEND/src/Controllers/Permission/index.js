const service = require('../../Services/Permission');

const findAll = async (req, res) => {
  // #swagger.tags = ['Roles']
  // #swagger.summary = 'Catálogo de permisos activos'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.list());
};

module.exports = { findAll };
