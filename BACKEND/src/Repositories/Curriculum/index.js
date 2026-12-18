const { Op, fn, col, literal } = require('sequelize');
const { Curriculum, CurriculumSubject } = require('../../Models');

const SUBJECT_ORDER = [['semester', 'ASC'], ['code', 'ASC']];

/** Vigentes primero y luego los más recientes; incluye totales sin traer las asignaturas. */
const findAll = (companyId, { current } = {}) =>
  Curriculum.findAll({
    where: { companyId, ...(current === undefined ? {} : { isCurrent: current }) },
    attributes: {
      include: [
        [literal('(SELECT COUNT(*) FROM academico.asignaturas a WHERE a.pensum_id = "Curriculum"."id")'), 'subjectsCount'],
        [literal('(SELECT COALESCE(SUM(a.creditos), 0) FROM academico.asignaturas a WHERE a.pensum_id = "Curriculum"."id")'), 'totalCredits'],
      ],
    },
    order: [['isCurrent', 'DESC'], ['year', 'DESC'], ['name', 'ASC']],
  });

const findOne = (where, options = {}) => Curriculum.findOne({ where, ...options });

const findWithSubjects = (where, options = {}) =>
  Curriculum.findOne({
    where,
    include: [{ model: CurriculumSubject, as: 'subjects', separate: true, order: SUBJECT_ORDER }],
    ...options,
  });

const findByCode = (code, companyId, options = {}) =>
  Curriculum.findOne({ where: { companyId, [Op.and]: [literal(`lower("Curriculum"."codigo") = ${Curriculum.sequelize.escape(code.toLowerCase())}`)] }, ...options });

const create = (data, options) => Curriculum.create(data, options);
const update = (curriculum, data, options) => curriculum.update(data, options);
const destroy = (curriculum, options) => curriculum.destroy(options);
const count = (companyId) => Curriculum.count({ where: { companyId } });

const listSubjects = (curriculumId, options = {}) => CurriculumSubject.findAll({ where: { curriculumId }, order: SUBJECT_ORDER, ...options });
const findSubject = (curriculumId, id, options = {}) => CurriculumSubject.findOne({ where: { curriculumId, id }, ...options });
const findSubjectById = (id, options = {}) => CurriculumSubject.findByPk(id, options);
const createSubject = (data, options) => CurriculumSubject.create(data, options);
const bulkCreateSubjects = (rows, options) => CurriculumSubject.bulkCreate(rows, options);
const updateSubject = (subject, data, options) => subject.update(data, options);
const destroySubject = (subject, options) => subject.destroy(options);
const destroyAllSubjects = (curriculumId, options) => CurriculumSubject.destroy({ where: { curriculumId }, ...options });

/** Quita un código de los prerrequisitos de las demás asignaturas del pensum. */
const removePrerequisite = (curriculumId, code, options) =>
  CurriculumSubject.update(
    { prerequisites: fn('array_remove', col('prerrequisitos'), code) },
    { where: { curriculumId }, ...options }
  );

/** Renombra un código dentro de los prerrequisitos (al cambiar el código de una asignatura). */
const renamePrerequisite = (curriculumId, from, to, options) =>
  CurriculumSubject.update(
    { prerequisites: fn('array_replace', col('prerrequisitos'), from, to) },
    { where: { curriculumId }, ...options }
  );

module.exports = {
  findAll,
  findOne,
  findWithSubjects,
  findByCode,
  create,
  update,
  destroy,
  count,
  listSubjects,
  findSubject,
  findSubjectById,
  createSubject,
  bulkCreateSubjects,
  updateSubject,
  destroySubject,
  destroyAllSubjects,
  removePrerequisite,
  renamePrerequisite,
};
