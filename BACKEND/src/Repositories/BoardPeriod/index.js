const { literal, Op } = require('sequelize');
const { BoardPeriod } = require('../../Models');

const COUNTS = {
  include: [
    [literal('(SELECT COUNT(*) FROM institucional.integrantes_mesa m WHERE m.periodo_id = "BoardPeriod"."id")'), 'membersCount'],
    [literal('(SELECT COUNT(*) FROM institucional.representantes_semestre r WHERE r.periodo_id = "BoardPeriod"."id")'), 'representativesCount'],
  ],
};

const findAll = (companyId) =>
  BoardPeriod.findAll({ where: { companyId }, attributes: COUNTS, order: [['isCurrent', 'DESC'], ['startDate', 'DESC'], ['id', 'DESC']] });

const findById = (id, companyId, options = {}) => BoardPeriod.findOne({ where: { id, companyId }, attributes: COUNTS, ...options });
const findCurrent = (companyId, options = {}) => BoardPeriod.findOne({ where: { companyId, isCurrent: true }, ...options });
const findByName = (name, companyId, options = {}) =>
  BoardPeriod.findOne({ where: { companyId, name: { [Op.iLike]: name } }, ...options });

/** Deja sin vigencia a todos los periodos (menos `exceptId`) antes de marcar uno como vigente. */
const clearCurrent = (companyId, exceptId, options) =>
  BoardPeriod.update(
    { isCurrent: false },
    { where: { companyId, isCurrent: true, ...(exceptId ? { id: { [Op.ne]: exceptId } } : {}) }, ...options }
  );

const create = (data, options) => BoardPeriod.create(data, options);
const update = (period, data, options) => period.update(data, options);
const destroy = (period, options) => period.destroy(options);

module.exports = { findAll, findById, findCurrent, findByName, clearCurrent, create, update, destroy };
