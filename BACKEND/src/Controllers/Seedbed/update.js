const service = require('../../Services/Seedbed');

module.exports = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Editar semillero (seedbeds.update o tutor con seedbeds.manage_own)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.update(req.valid.params.id, req.valid.body, req.user));
};
