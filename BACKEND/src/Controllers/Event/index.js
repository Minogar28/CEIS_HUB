const service = require('../../Services/Event');

const findAll = async (req, res) => {
  // #swagger.tags = ['Eventos']
  // #swagger.summary = 'Listar eventos (público, paginado). Filtros: type, status, tab=upcoming|past'
  res.json(await service.list(req.valid.query, req.user));
};

const findOne = async (req, res) => {
  // #swagger.tags = ['Eventos']
  // #swagger.summary = 'Evento por id o slug (público)'
  res.json(await service.get(req.valid.params.idOrSlug, req.user));
};

const create = async (req, res) => {
  // #swagger.tags = ['Eventos']
  // #swagger.summary = 'Crear un evento'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.create(req.valid.body, req.user));
};

const update = async (req, res) => {
  // #swagger.tags = ['Eventos']
  // #swagger.summary = 'Editar un evento'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.update(req.valid.params.id, req.valid.body, req.user));
};

const remove = async (req, res) => {
  // #swagger.tags = ['Eventos']
  // #swagger.summary = 'Eliminar un evento'
  // #swagger.security = [{ bearerAuth: [] }]
  await service.remove(req.valid.params.id, req.user);
  res.status(204).end();
};

const register = async (req, res) => {
  // #swagger.tags = ['Eventos']
  // #swagger.summary = 'Inscribirse a un evento (público, con jornada day|night). 409 EVENT_CLOSED | EVENT_ENDED | EVENT_FULL | REGISTRATION_DUPLICATED'
  res.status(201).json(await service.register(req.valid.params.id, req.valid.body));
};

const registrations = async (req, res) => {
  // #swagger.tags = ['Eventos']
  // #swagger.summary = 'Inscritos de un evento (events.read). Filtro: shift=day|night'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.listRegistrations(req.valid.params.id, req.valid.query, req.user));
};

module.exports = { findAll, findOne, create, update, remove, register, registrations };
