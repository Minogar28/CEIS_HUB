const { SemesterTip } = require('../../Models');

const ORDER = [['order', 'ASC'], ['id', 'ASC']];

const listByCurriculum = (curriculumId, { semester } = {}, options = {}) =>
  SemesterTip.findAll({
    where: { curriculumId, ...(semester === undefined ? {} : { semester }) },
    order: ORDER,
    ...options,
  });

const findById = (id, options = {}) => SemesterTip.findByPk(id, options);
const create = (data, options) => SemesterTip.create(data, options);
const update = (tip, data, options) => tip.update(data, options);
const destroy = (tip, options) => tip.destroy(options);

module.exports = { listByCurriculum, findById, create, update, destroy };
