const service = require('../../Services/Form');

const findAll = async (req, res) => {
  // #swagger.tags = ['Formularios']
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.list(req.valid.query, req.user));
};
const findPublic = async (req, res) => {
  // #swagger.tags = ['Formularios']
  // #swagger.summary = 'Formularios abiertos que se muestran en el sitio (público)'
  res.json(await service.listPublic());
};
const findOne = async (req, res) => {
  // #swagger.tags = ['Formularios']
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.get(req.valid.params.id, req.user));
};
const create = async (req, res) => {
  // #swagger.tags = ['Formularios']
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.create(req.valid.body, req.user));
};
const update = async (req, res) => {
  // #swagger.tags = ['Formularios']
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.update(req.valid.params.id, req.valid.body, req.user));
};
const remove = async (req, res) => {
  // #swagger.tags = ['Formularios']
  // #swagger.summary = 'Eliminar del panel (el formulario de Google y sus respuestas se conservan)'
  // #swagger.security = [{ bearerAuth: [] }]
  await service.remove(req.valid.params.id, req.user);
  res.status(204).end();
};
const publish = async (req, res) => {
  // #swagger.tags = ['Formularios']
  // #swagger.summary = 'Crear o actualizar en Google Forms y dejarlo aceptando respuestas'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.publish(req.valid.params.id, req.user));
};
const close = async (req, res) => {
  // #swagger.tags = ['Formularios']
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.close(req.valid.params.id, req.user));
};
const reopen = async (req, res) => {
  // #swagger.tags = ['Formularios']
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.reopen(req.valid.params.id, req.user));
};
const syncResponses = async (req, res) => {
  // #swagger.tags = ['Formularios']
  // #swagger.summary = 'Contar las respuestas recibidas en Google Forms'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.syncResponses(req.valid.params.id, req.user));
};

module.exports = { findAll, findPublic, findOne, create, update, remove, publish, close, reopen, syncResponses };
