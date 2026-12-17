const { BoardMember } = require('../../Models');

const ORDER = [['isExecutive', 'DESC'], ['order', 'ASC'], ['name', 'ASC']];

const findAll = (companyId) => BoardMember.findAll({ where: { companyId }, order: ORDER });
const findById = (id, companyId, options = {}) => BoardMember.findOne({ where: { id, companyId }, ...options });
const create = (data, options) => BoardMember.create(data, options);
const update = (member, data, options) => member.update(data, options);
const destroy = (member, options) => member.destroy(options);
const count = (companyId) => BoardMember.count({ where: { companyId } });

module.exports = { findAll, findById, create, update, destroy, count };
