const config = require('../../Config');
const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const catalogs = require('../Catalog');
const reactions = require('../../Repositories/Reaction');
const media = require('../MediaFile');
const { uniqueSlug } = require('../../Shared/slugify');
const { parseListParams, toPaginated, isFilterSet } = require('../../Shared/pagination');
const repository = require('../../Repositories/Event');
const { toEventDto, toRegistrationDto, hasEventEnded } = require('../../Mappers/content');
const { toDateOnly } = require('../../Shared/calendarDate');

const SORTABLE = { startDate: 'date', title: 'title', type: 'type', status: 'status' };
const REGISTRATION_SORTABLE = { createdAt: 'createdAt', name: 'name', semester: 'semester', shift: 'shift' };

/** startDate (API) → date (modelo). */
const toAttributes = ({ startDate, ...rest }) => ({ ...rest, ...(startDate !== undefined ? { date: startDate } : {}) });

const companyOf = (actor) => (actor ? actor.companyId : config.companyId);

const findOrFail = async (where, options) => {
  const event = await repository.findOne(where, options);
  if (!event) throw AppError.notFound('El evento no existe.');
  return event;
};

const list = async (query, actor) => {
  const params = parseListParams(query, { sortable: SORTABLE, defaultSort: 'date' });
  if (!query.sortBy && query.tab === 'past') params.order = [['date', 'DESC']];
  const result = await repository.list({
    companyId: companyOf(actor),
    search: params.search,
    type: isFilterSet(query.type) ? query.type : undefined,
    status: isFilterSet(query.status) ? query.status : undefined,
    // La pestaña mira el estado y también la fecha de fin: un evento «open» que ya pasó va a «pasados»
    tab: query.tab,
    today: toDateOnly(),
    from: query.from,
    to: query.to,
    order: params.order,
    limit: params.limit,
    offset: params.offset,
  });
  return toPaginated(result, params, toEventDto);
};

const get = async (idOrSlug, actor) => {
  const key = /^\d+$/.test(String(idOrSlug)) ? { id: Number(idOrSlug) } : { slug: String(idOrSlug) };
  return toEventDto(await findOrFail({ ...key, companyId: companyOf(actor) }));
};

const assertDates = ({ startDate, endDate }) => {
  if (startDate && endDate && endDate < startDate) {
    throw AppError.validation({ endDate: 'La fecha de fin no puede ser anterior al inicio.' });
  }
};

const create = async (payload, actor) => {
  assertDates(payload);
  return sequelize.transaction(async (transaction) => {
    payload = { ...payload, type: await catalogs.assertValue('event_types', payload.type, actor.companyId, 'type', transaction) };
    const slug = await uniqueSlug(payload.title, async (s) => Boolean(await repository.findBySlug(s, actor.companyId, { transaction })));
    const event = await repository.create(
      { ...toAttributes(payload), slug, companyId: actor.companyId, createdBy: actor.id },
      { transaction }
    );
    await audit.log({ actor, action: 'events.create', entity: 'events', entityId: event.id, transaction });
    return toEventDto(await findOrFail({ id: event.id }, { transaction }));
  });
};

const update = async (id, payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const event = await findOrFail({ id, companyId: actor.companyId }, { transaction });
    if (payload.type !== undefined) {
      payload = { ...payload, type: await catalogs.assertValue('event_types', payload.type, actor.companyId, 'type', transaction) };
    }
    assertDates({ startDate: payload.startDate || event.date, endDate: payload.endDate === undefined ? event.endDate : payload.endDate });
    const previousImage = event.imageUrl;
    await repository.update(event, { ...toAttributes(payload), updatedBy: actor.id }, { transaction });
    await media.releaseImages([previousImage], [event.imageUrl], transaction);
    await audit.log({ actor, action: 'events.update', entity: 'events', entityId: event.id, transaction });
    return toEventDto(await findOrFail({ id: event.id }, { transaction }));
  });

const remove = async (id, actor) =>
  sequelize.transaction(async (transaction) => {
    const event = await findOrFail({ id, companyId: actor.companyId }, { transaction });
    await repository.destroy(event, { transaction });
    await media.releaseImages([event.imageUrl], [], transaction);
    await media.removeAttachmentsOf('events', event.id, transaction);
    await reactions.removeFor('events', event.id, { transaction });
    await audit.log({ actor, action: 'events.delete', entity: 'events', entityId: event.id, metadata: { title: event.title }, transaction });
  });

/** Público. Bloquea la fila del evento para que el cupo no se sobrepase con inscripciones simultáneas. */
const register = async (id, payload) =>
  sequelize.transaction(async (transaction) => {
    const event = await repository.lockById(id, transaction);
    if (!event || event.companyId !== config.companyId) throw AppError.notFound('El evento no existe.');
    if (event.status !== 'open') throw AppError.conflict('Las inscripciones para este evento están cerradas.', 'EVENT_CLOSED');
    if (hasEventEnded(event)) throw AppError.conflict('Este evento ya terminó: no admite inscripciones.', 'EVENT_ENDED');
    if (await repository.findRegistration(event.id, payload.studentCode, { transaction })) {
      throw AppError.conflict('Ya estás inscrito en este evento.', 'REGISTRATION_DUPLICATED', { studentCode: 'Ya hay una inscripción con este código.' });
    }
    if (event.capacity && (await repository.countRegistrations(event.id, { transaction })) >= event.capacity) {
      throw AppError.conflict('El evento alcanzó su cupo máximo.', 'EVENT_FULL');
    }
    const registration = await repository.createRegistration({ ...payload, eventId: event.id }, { transaction });
    return toRegistrationDto(registration);
  });

const listRegistrations = async (id, query, actor) => {
  const event = await findOrFail({ id, companyId: actor.companyId });
  const params = parseListParams(query, { sortable: REGISTRATION_SORTABLE, defaultSort: 'createdAt' });
  const result = await repository.listRegistrations({ eventId: event.id, ...params, shift: isFilterSet(query.shift) ? query.shift : undefined });
  return toPaginated(result, params, toRegistrationDto);
};

module.exports = { list, get, create, update, remove, register, listRegistrations };
