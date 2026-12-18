const service = require('../../Services/Contact');

const submit = async (req, res) => {
  // #swagger.tags = ['Contacto']
  // #swagger.summary = 'Enviar mensaje al consejo (público)'
  res.status(201).json(await service.submit(req.valid.body));
};

const findAll = async (req, res) => {
  // #swagger.tags = ['Contacto']
  // #swagger.summary = 'Bandeja de mensajes (contact.read)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.list(req.valid.query, req.user));
};

const update = async (req, res) => {
  // #swagger.tags = ['Contacto']
  // #swagger.summary = 'Cambiar estado: nuevo | leido | archivado'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.updateStatus(req.valid.params.id, req.valid.body, req.user));
};

module.exports = { submit, findAll, update };
