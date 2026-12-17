const service = require('../../Services/Role');

module.exports = async (req, res) => {
  // #swagger.tags = ['Roles']
  // #swagger.summary = 'Crear rol'
  // #swagger.security = [{ bearerAuth: [] }]
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { name: 'Editor', description: 'Publica noticias', permissions: ['news.read', 'news.create'] } } } } */
  res.status(201).json(await service.create(req.valid.body, req.user));
};
