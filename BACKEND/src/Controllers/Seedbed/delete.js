const service = require('../../Services/Seedbed');

module.exports = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Eliminar semillero y todo lo asociado (seedbeds.delete)'
  // #swagger.security = [{ bearerAuth: [] }]
  await service.remove(req.valid.params.id, req.user);
  res.status(204).end();
};
