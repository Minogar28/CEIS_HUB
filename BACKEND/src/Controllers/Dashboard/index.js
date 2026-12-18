const service = require('../../Services/Dashboard');

const stats = async (req, res) => {
  // #swagger.tags = ['Dashboard']
  // #swagger.summary = 'Contadores del panel según los permisos del usuario'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.stats(req.user));
};

module.exports = { stats };
