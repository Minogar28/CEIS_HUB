const { literal, Op } = require('sequelize');
const { Event, EventRegistration } = require('../../Models');
const { searchCondition } = require('../../Shared/pagination');

const REGISTERED_COUNT = [
  literal('(SELECT count(*) FROM contenido.inscripciones_evento i WHERE i.evento_id = "Event"."id")'),
  'registeredCount',
];
const WITH_COUNT = { include: [REGISTERED_COUNT] };

const END_DATE = 'COALESCE("Event"."fecha_fin", "Event"."fecha_inicio")';

/**
 * `tab` + `today` (AAAA-MM-DD en Colombia): próximos = abiertos que no han terminado;
 * pasados = cerrados, finalizados o cuyo último día ya pasó (aunque sigan «open»).
 */
const tabCondition = (tab, today) => {
  const escaped = Event.sequelize.escape(today);
  if (tab === 'upcoming') return { [Op.and]: [{ status: 'open' }, literal(`${END_DATE} >= ${escaped}`)] };
  return { [Op.or]: [{ status: { [Op.in]: ['closed', 'finished'] } }, literal(`${END_DATE} < ${escaped}`)] };
};

const list = ({ companyId, search, type, status, tab, today, from, to, order, limit, offset }) => {
  const where = { companyId };
  const and = [];
  if (type) where.type = type;
  if (status) where.status = status;
  if (tab) and.push(tabCondition(tab, today));
  // Un evento de varios días cuenta si toca cualquier día del rango
  if (to) where.date = { [Op.lte]: to };
  if (from) and.push(literal(`${END_DATE} >= ${Event.sequelize.escape(from)}`));
  if (and.length) where[Op.and] = and;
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
const listRegistrations = ({ eventId, search, shift, order, limit, offset }) => {
  const where = { eventId };
  if (shift) where.shift = shift;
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
