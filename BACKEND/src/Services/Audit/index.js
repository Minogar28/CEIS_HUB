const { parseListParams, toPaginated, isFilterSet } = require('../../Shared/pagination');
const { addDays, startOfDay } = require('../../Shared/calendarDate');
const repository = require('../../Repositories/Audit');
const { fullName } = require('../../Mappers/security');

const SORTABLE = { createdAt: 'createdAt', action: 'action', entity: 'entity' };

const toAuditDto = (r) => ({
  id: String(r.id),
  action: r.action,
  entity: r.entity,
  entityId: r.entityId || undefined,
  metadata: r.metadata || {},
  user: r.user ? { id: String(r.user.id), name: fullName(r.user), email: r.user.email } : null,
  createdAt: new Date(r.createdAt).toISOString(),
});

const list = async (query, actor) => {
  const params = parseListParams(query, { sortable: SORTABLE, defaultSort: 'createdAt' });
  if (!query.sortBy) params.order = [['createdAt', 'DESC'], ['id', 'DESC']];
  const result = await repository.list({
    companyId: actor.companyId,
    search: params.search,
    entity: isFilterSet(query.entity) ? query.entity : undefined,
    from: query.from && startOfDay(query.from),
    to: query.to && startOfDay(addDays(query.to, 1)),
    order: params.order,
    limit: params.limit,
    offset: params.offset,
  });
  return toPaginated(result, params, toAuditDto);
};

const entities = (actor) => repository.entities(actor.companyId);

module.exports = { list, entities };
