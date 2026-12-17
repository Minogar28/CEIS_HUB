const service = require('../../Services/User');

module.exports = async (req, res) => {
  // #swagger.tags = ['Users']
  // #swagger.summary = 'Editar usuario (parcial)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.update(req.valid.params.id, req.valid.body, req.user));
};
