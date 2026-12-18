const { BoardMember, BoardPeriod } = require('../../Models');

const ORDER = [['isExecutive', 'DESC'], ['order', 'ASC'], ['name', 'ASC']];

const findByPeriod = (periodId, companyId, { onlyActive = false } = {}) =>
  BoardMember.findAll({ where: { periodId, companyId, ...(onlyActive ? { isActive: true } : {}) }, order: ORDER });
const findById = (id, companyId, options = {}) => BoardMember.findOne({ where: { id, companyId }, ...options });
const avatarsOfPeriod = async (periodId, options = {}) =>
  (await BoardMember.findAll({ where: { periodId }, attributes: ['avatarUrl'], ...options })).map((m) => m.avatarUrl);
const create = (data, options) => BoardMember.create(data, options);
const update = (member, data, options) => member.update(data, options);
const destroy = (member, options) => member.destroy(options);
/** Activos del periodo vigente: los que se ven en el sitio. */
const countCurrent = async (companyId) => {
  const period = await BoardPeriod.findOne({ where: { companyId, isCurrent: true }, attributes: ['id'] });
  return period ? BoardMember.count({ where: { companyId, periodId: period.id, isActive: true } }) : 0;
};

module.exports = { findByPeriod, findById, avatarsOfPeriod, create, update, destroy, countCurrent };
