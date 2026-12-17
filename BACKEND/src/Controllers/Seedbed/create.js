const service = require('../../Services/Seedbed');

module.exports = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Crear semillero (seedbeds.create)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.create(req.valid.body, req.user));
};
