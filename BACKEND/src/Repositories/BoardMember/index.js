const { BoardMember } = require('../../Models');

const ORDER = [['isExecutive', 'DESC'], ['order', 'ASC'], ['name', 'ASC']];

const findByPeriod = (periodId, companyId, { onlyActive = false } = {}) =>
  BoardMember.findAll({ where: { periodId, companyId, ...(onlyActive ? { isActive: true } : {}) }, order: ORDER });
const findById = (id, companyId, options = {}) => BoardMember.findOne({ where: { id, companyId }, ...options });
const avatarsOfPeriod = async (periodId, options = {}) =>
  (await BoardMember.findAll({ where: { periodId }, attributes: ['avatarUrl'], ...options })).map((m) => m.avatarUrl);
const create = (data, options) => BoardMember.create(data, options);
const update = (member, data, options) => member.update(data, options);
const destroy = (member, options) => member.destroy(options);
const count = (companyId) => BoardMember.count({ where: { companyId } });

module.exports = { findByPeriod, findById, avatarsOfPeriod, create, update, destroy, count };
