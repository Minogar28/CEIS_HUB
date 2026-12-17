const service = require('../../Services/Seedbed');

const add = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Añadir integrante (devuelve el semillero)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.addMember(req.valid.params.id, req.valid.body, req.user));
};

const remove = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Quitar integrante (devuelve el semillero)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.removeMember(req.valid.params.id, req.valid.params.memberId, req.user));
};

module.exports = { add, remove };
