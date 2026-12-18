const service = require('../../Services/BoardPeriod');

const findAll = async (req, res) => {
  // #swagger.tags = ['Junta Directiva']
  // #swagger.summary = 'Periodos de la junta directiva (vigente primero) con conteos'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.list(req.user));
};

const current = async (req, res) => {
  // #swagger.tags = ['Junta Directiva']
  // #swagger.summary = 'Periodo vigente con integrantes y representantes activos (público)'
  res.json(await service.current(req.user));
};

const create = async (req, res) => {
  // #swagger.tags = ['Junta Directiva']
  // #swagger.summary = 'Crear un periodo de la Junta Directiva'
  // #swagger.security = [{ bearerAuth: [] }]
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { name: '2025-2026', startDate: '2025-02-01', endDate: '2026-01-31', isCurrent: true } } } } */
  res.status(201).json(await service.create(req.valid.body, req.user));
};

const update = async (req, res) => {
  // #swagger.tags = ['Junta Directiva']
  // #swagger.summary = 'Editar un periodo (nombre, fechas, vigente, fotos de grupo)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.update(req.valid.params.id, req.valid.body, req.user));
};

const remove = async (req, res) => {
  // #swagger.tags = ['Junta Directiva']
  // #swagger.summary = 'Elimina el periodo con sus integrantes y representantes'
  // #swagger.security = [{ bearerAuth: [] }]
  await service.remove(req.valid.params.id, req.user);
  res.status(204).end();
};

module.exports = { findAll, current, create, update, remove };
