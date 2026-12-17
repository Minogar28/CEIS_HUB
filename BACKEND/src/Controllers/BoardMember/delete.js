const service = require('../../Services/BoardMember');

module.exports = async (req, res) => {
  // #swagger.tags = ['Mesa Directiva']
  // #swagger.summary = 'Eliminar integrante'
  // #swagger.security = [{ bearerAuth: [] }]
  await service.remove(req.valid.params.id, req.user);
  res.status(204).end();
};
