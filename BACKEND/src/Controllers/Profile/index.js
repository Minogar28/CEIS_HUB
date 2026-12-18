const service = require('../../Services/Profile');

const update = async (req, res) => {
  // #swagger.tags = ['Auth']
  // #swagger.summary = 'Editar mis datos (nombres, teléfono y semestre)'
  // #swagger.security = [{ bearerAuth: [] }]
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { firstName: 'Ana', lastName: 'Rodríguez', phone: '3001234567', semester: 3 } } } } */
  res.json(await service.update(req.valid.body, req.user));
};

const setAvatar = async (req, res) => {
  // #swagger.tags = ['Auth']
  // #swagger.summary = 'Cambiar mi foto de perfil (multipart file: PNG/JPG/WebP, máx. 5 MB)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.setAvatar(req.file, req.user));
};

const removeAvatar = async (req, res) => {
  // #swagger.tags = ['Auth']
  // #swagger.summary = 'Quitar mi foto de perfil'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.removeAvatar(req.user));
};

module.exports = { update, setAvatar, removeAvatar };
