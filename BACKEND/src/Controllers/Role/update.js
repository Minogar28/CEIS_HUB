const service = require('../../Services/Role');

module.exports = async (req, res) => {
  // #swagger.tags = ['Roles']
  // #swagger.summary = 'Editar rol (los de sistema no cambian de nombre)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.update(req.valid.params.id, req.valid.body, req.user));
};
