const service = require('../../Services/BoardMember');

module.exports = async (req, res) => {
  // #swagger.tags = ['Mesa Directiva']
  // #swagger.summary = 'Editar integrante'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.update(req.valid.params.id, req.valid.body, req.user));
};
