const service = require('../../Services/BoardMember');

const findAll = async (req, res) => {
  // #swagger.tags = ['Mesa Directiva']
  // #swagger.summary = 'Integrantes de un periodo (público: solo activos del periodo vigente)'
  res.json(await service.list(req.valid.query, req.user));
};

const findById = async (req, res) => {
  // #swagger.tags = ['Mesa Directiva']
  // #swagger.summary = 'Detalle de un integrante'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.get(req.valid.params.id, req.user));
};

module.exports = { findAll, findById };
