const { Op } = require('sequelize');
const { StudyResource, CurriculumSubject, Curriculum } = require('../../Models');

const ORDER = [['order', 'ASC'], ['id', 'ASC']];

/** Recursos de una o varias asignaturas, en el orden en que se muestran. */
const listBySubjectIds = (subjectIds, options = {}) =>
  StudyResource.findAll({ where: { subjectId: { [Op.in]: subjectIds } }, order: ORDER, ...options });

const findById = (id, options = {}) => StudyResource.findByPk(id, options);

/** Con la asignatura y su pensum, para comprobar la empresa dueña del recurso. */
const findByIdWithOwner = (id, options = {}) =>
  StudyResource.findByPk(id, {
    include: [{ model: CurriculumSubject, as: 'subject', include: [{ model: Curriculum, as: 'curriculum' }] }],
    ...options,
  });

const create = (data, options) => StudyResource.create(data, options);
const update = (resource, data, options) => resource.update(data, options);
const destroy = (resource, options) => resource.destroy(options);

module.exports = { listBySubjectIds, findById, findByIdWithOwner, create, update, destroy };
