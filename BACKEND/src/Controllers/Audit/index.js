const service = require('../../Services/Audit');

const findAll = async (req, res) => {
  // #swagger.tags = ['Auditoría']
  // #swagger.summary = 'Registro de operaciones, paginado (search, entity, from, to) — audit.read'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.list(req.valid.query, req.user));
};

const entities = async (req, res) => {
  // #swagger.tags = ['Auditoría']
  // #swagger.summary = 'Tipos de registro presentes en la auditoría (para el filtro)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.entities(req.user));
};

module.exports = { findAll, entities };
