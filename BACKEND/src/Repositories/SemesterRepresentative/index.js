const { SemesterRepresentative } = require('../../Models');

const ORDER = [['shift', 'ASC'], ['semester', 'ASC'], ['name', 'ASC']];

const findByPeriod = (periodId, companyId, { onlyActive = false } = {}) =>
  SemesterRepresentative.findAll({ where: { periodId, companyId, ...(onlyActive ? { isActive: true } : {}) }, order: ORDER });
const findById = (id, companyId, options = {}) => SemesterRepresentative.findOne({ where: { id, companyId }, ...options });
const photosOfPeriod = async (periodId, options = {}) =>
  (await SemesterRepresentative.findAll({ where: { periodId }, attributes: ['photoUrl'], ...options })).map((r) => r.photoUrl);
const create = (data, options) => SemesterRepresentative.create(data, options);
const update = (rep, data, options) => rep.update(data, options);
const destroy = (rep, options) => rep.destroy(options);

module.exports = { findByPeriod, findById, photosOfPeriod, create, update, destroy };
