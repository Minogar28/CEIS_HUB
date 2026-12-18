const { literal, Op } = require('sequelize');
const { Event, EventRegistration } = require('../../Models');
const { searchCondition } = require('../../Shared/pagination');

const REGISTERED_COUNT = [
  literal('(SELECT count(*) FROM contenido.inscripciones_evento i WHERE i.evento_id = "Event"."id")'),
  'registeredCount',
];
const WITH_COUNT = { include: [REGISTERED_COUNT] };

const list = ({ companyId, search, type, status, statuses, from, to, order, limit, offset }) => {
  const where = { companyId };
  if (type) where.type = type;
  if (status) where.status = status;
  if (statuses) where.status = { [Op.in]: statuses };
  // Un evento de varios días cuenta si toca cualquier día del rango
  if (to) where.date = { [Op.lte]: to };
  if (from) where[Op.and] = [literal(`COALESCE("Event"."fecha_fin", "Event"."fecha_inicio") >= ${Event.sequelize.escape(from)}`)];
  const s = searchCondition(search, ['Event.titulo', 'Event.descripcion', 'Event.lugar']);
  if (s) Object.assign(where, s);
  return Event.findAndCountAll({ where, order, limit, offset, attributes: WITH_COUNT });
};

const findOne = (where, options = {}) => Event.findOne({ where, attributes: WITH_COUNT, ...options });
const findBySlug = (slug, companyId, options = {}) => Event.findOne({ where: { slug, companyId }, ...options });
const lockById = (id, transaction) => Event.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
const create = (data, options) => Event.create(data, options);
const update = (e, data, options) => e.update(data, options);
const destroy = (e, options) => e.destroy(options);
const count = (where) => Event.count({ where });

const countRegistrations = (eventId, options = {}) => EventRegistration.count({ where: { eventId }, ...options });
const findRegistration = (eventId, studentCode, options = {}) =>
  EventRegistration.findOne({ where: { eventId, studentCode }, ...options });
const createRegistration = (data, options) => EventRegistration.create(data, options);
const listRegistrations = ({ eventId, search, order, limit, offset }) => {
  const where = { eventId };
  const s = searchCondition(search, ['EventRegistration.nombre', 'EventRegistration.email', 'EventRegistration.codigo_estudiante']);
  if (s) Object.assign(where, s);
  return EventRegistration.findAndCountAll({ where, order, limit, offset });
};

module.exports = {
  list,
  findOne,
  findBySlug,
  lockById,
  create,
  update,
  destroy,
  count,
  countRegistrations,
  findRegistration,
  createRegistration,
  listRegistrations,
};
