const { Op } = require('sequelize');
const { SemesterRepresentative, BoardPeriod } = require('../../Models');

const ORDER = [['shift', 'ASC'], ['semester', 'ASC'], ['name', 'ASC']];

const findByPeriod = (periodId, companyId, { onlyActive = false } = {}) =>
  SemesterRepresentative.findAll({ where: { periodId, companyId, ...(onlyActive ? { isActive: true } : {}) }, order: ORDER });
const findById = (id, companyId, options = {}) => SemesterRepresentative.findOne({ where: { id, companyId }, ...options });
const photosOfPeriod = async (periodId, options = {}) =>
  (await SemesterRepresentative.findAll({ where: { periodId }, attributes: ['photoUrl'], ...options })).map((r) => r.photoUrl);
/** Cupo ocupado de un semestre, sumando ambas jornadas y los inactivos. */
const countBySemester = (periodId, semester, { exceptId, ...options } = {}) =>
  SemesterRepresentative.count({ where: { periodId, semester, ...(exceptId ? { id: { [Op.ne]: exceptId } } : {}) }, ...options });
const create = (data, options) => SemesterRepresentative.create(data, options);
const update = (rep, data, options) => rep.update(data, options);
const destroy = (rep, options) => rep.destroy(options);
/** Activos del periodo vigente: los que se ven en el sitio. */
const countCurrent = async (companyId) => {
  const period = await BoardPeriod.findOne({ where: { companyId, isCurrent: true }, attributes: ['id'] });
  return period ? SemesterRepresentative.count({ where: { companyId, periodId: period.id, isActive: true } }) : 0;
};

module.exports = { findByPeriod, findById, countBySemester, photosOfPeriod, create, update, destroy, countCurrent };
