const service = require('../../Services/Reaction');

const list = async (req, res) => {
  // #swagger.tags = ['Reacciones']
  // #swagger.summary = 'Corazones y calificaciones de varios contenidos (?ids=1,2,3). Con sesión incluye lo que marcó el usuario'
  res.json(await service.summaries(req.valid.params.type, req.valid.query.ids, req.user));
};

const like = async (req, res) => {
  // #swagger.tags = ['Reacciones']
  // #swagger.summary = 'Dar o quitar el corazón'
  // #swagger.security = [{ bearerAuth: [] }]
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { liked: true } } } } */
  res.json(await service.like(req.valid.params.type, req.valid.params.id, req.valid.body.liked, req.user));
};

const rate = async (req, res) => {
  // #swagger.tags = ['Reacciones']
  // #swagger.summary = 'Calificar de 1 a 5 (0 la quita). Solo eventos finalizados'
  // #swagger.security = [{ bearerAuth: [] }]
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { value: 4 } } } } */
  // #swagger.responses[409] = { description: 'RATING_NOT_AVAILABLE' }
  res.json(await service.rate(req.valid.params.type, req.valid.params.id, req.valid.body.value, req.user));
};

module.exports = { list, like, rate };
