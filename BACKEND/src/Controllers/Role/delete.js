const service = require('../../Services/Role');

module.exports = async (req, res) => {
  // #swagger.tags = ['Roles']
  // #swagger.summary = 'Eliminar rol. 403 si es de sistema, 409 si tiene usuarios'
  // #swagger.security = [{ bearerAuth: [] }]
  await service.remove(req.valid.params.id, req.user);
  res.status(204).end();
};
