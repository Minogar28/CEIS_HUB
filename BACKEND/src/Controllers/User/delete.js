const service = require('../../Services/User');

module.exports = async (req, res) => {
  // #swagger.tags = ['Users']
  // #swagger.summary = 'Eliminar usuario (borrado lógico). 403 si es superadmin'
  // #swagger.security = [{ bearerAuth: [] }]
  await service.remove(req.valid.params.id, req.user);
  res.status(204).end();
};
