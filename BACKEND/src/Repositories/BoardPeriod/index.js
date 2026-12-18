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

/** Bloquea la fila del periodo: serializa las altas que dependen de un cupo. */
const lock = (id, transaction) => BoardPeriod.findByPk(id, { attributes: ['id'], transaction, lock: transaction.LOCK.UPDATE });

/** Deja sin vigencia a todos los periodos (menos `exceptId`) antes de marcar uno como vigente. */
const clearCurrent = (companyId, exceptId, options) =>
  BoardPeriod.update(
    { isCurrent: false },
    { where: { companyId, isCurrent: true, ...(exceptId ? { id: { [Op.ne]: exceptId } } : {}) }, ...options }
  );

const create = (data, options) => BoardPeriod.create(data, options);
const update = (period, data, options) => period.update(data, options);
const destroy = (period, options) => period.destroy(options);
const count = (companyId) => BoardPeriod.count({ where: { companyId } });

module.exports = { count, findAll, findById, findCurrent, findByName, lock, clearCurrent, create, update, destroy };
