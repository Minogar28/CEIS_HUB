const service = require('../../Services/Analytics');

const recordView = async (req, res) => {
  // #swagger.tags = ['Analítica']
  // #swagger.summary = 'Contar una visita a un módulo (sin datos personales; solo suma al total del día)'
  await service.recordView(req.valid.body, req.user);
  res.status(204).end();
};

const summary = async (req, res) => {
  // #swagger.tags = ['Analítica']
  // #swagger.summary = 'Visitas por día, módulo y rol (from, to) — analytics.read'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.summary(req.valid.query, req.user));
};

module.exports = { recordView, summary };
