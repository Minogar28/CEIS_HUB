const { Op } = require('sequelize');
const { AuditLog, User } = require('../../Models');
const { searchCondition } = require('../../Shared/pagination');

const WITH_USER = { model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'username', 'email'], paranoid: false, required: false };

const list = ({ companyId, search, entity, from, to, order, limit, offset }) => {
  const where = { companyId };
  if (entity) where.entity = entity;
  if (from || to) where.createdAt = { ...(from ? { [Op.gte]: from } : {}), ...(to ? { [Op.lt]: to } : {}) };
  const s = searchCondition(search, ['AuditLog.accion', 'user.nombres', 'user.apellidos', 'user.email']);
  if (s) where[Op.and] = [s];
  return AuditLog.findAndCountAll({ where, include: [WITH_USER], order, limit, offset });
};

const entities = async (companyId) =>
  (await AuditLog.findAll({ where: { companyId }, attributes: ['entity'], group: ['entity'], order: ['entity'], raw: true })).map((r) => r.entity);

module.exports = { list, entities };
