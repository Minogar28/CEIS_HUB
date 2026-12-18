/**
 * Guía de estudio: tips por semestre y recursos de apoyo por asignatura de un pensum.
 * Es un módulo aparte del pensum (permiso study_guides.update): el pensum define las
 * asignaturas y la guía solo las acompaña con material.
 */
const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const curricula = require('../Curriculum');
const curriculumRepository = require('../../Repositories/Curriculum');
const studyResourceRepository = require('../../Repositories/StudyResource');
const semesterTipRepository = require('../../Repositories/SemesterTip');
const { toStudyResourceDto, toSemesterTipDto, toGuideSubjectDto } = require('../../Mappers/curriculum');

const RESOURCE_NOT_FOUND = () => AppError.notFound('El recurso no existe.');
const TIP_NOT_FOUND = () => AppError.notFound('El tip no existe.');
const SUBJECT_NOT_FOUND = () => AppError.notFound('La asignatura no existe.');

/** Asignatura por id con su pensum, comprobando que sea de la empresa del actor. */
const getSubjectOrFail = async (subjectId, actor, options) => {
  const subject = await curriculumRepository.findSubjectById(subjectId, options);
  if (!subject || subject.companyId !== actor.companyId) throw SUBJECT_NOT_FOUND();
  return subject;
};

const getResourceOrFail = async (resourceId, actor, options) => {
  const resource = await studyResourceRepository.findByIdWithOwner(resourceId, options);
  if (!resource || !resource.subject || resource.subject.curriculum.companyId !== actor.companyId) {
    throw RESOURCE_NOT_FOUND();
  }
  return resource;
};

const getTipOrFail = async (tipId, actor, options) => {
  const tip = await semesterTipRepository.findById(tipId, options);
  if (!tip || tip.companyId !== actor.companyId) throw TIP_NOT_FOUND();
  return tip;
};

/**
 * Público ("Guía de estudio"): tips del semestre y recursos agrupados por
 * asignatura. Sin `semester` devuelve todo el pensum (lo usa también el admin).
 */
const guide = async (idOrCode, { semester } = {}, actor) => {
  const curriculum = await curricula.get(idOrCode, actor);
  const subjectIds = curriculum.subjects.map((s) => Number(s.id));
  const [resources, tips] = await Promise.all([
    subjectIds.length ? studyResourceRepository.listBySubjectIds(subjectIds) : [],
    semesterTipRepository.listByCurriculum(Number(curriculum.id), semester === undefined ? {} : { semester }),
  ]);
  const bySubject = new Map();
  resources.forEach((r) => {
    if (!bySubject.has(r.subjectId)) bySubject.set(r.subjectId, []);
    bySubject.get(r.subjectId).push(r);
  });
  return {
    tips: tips.map(toSemesterTipDto),
    subjects: curriculum.subjects
      .filter((s) => semester === undefined || s.semester === semester)
      .map((s) => toGuideSubjectDto(s, bySubject.get(Number(s.id)) || [])),
  };
};

const createResource = async (subjectId, payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const subject = await getSubjectOrFail(subjectId, actor, { transaction });
    const resource = await studyResourceRepository.create(
      { ...payload, subjectId: subject.id, companyId: actor.companyId, createdBy: actor.id },
      { transaction }
    );
    await audit.log({
      actor,
      action: 'study_guides.resource_create',
      entity: 'study_guides',
      entityId: subject.curriculumId,
      metadata: { subjectId: subject.id, type: payload.type },
      transaction,
    });
    return toStudyResourceDto(resource);
  });

const updateResource = async (resourceId, payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const resource = await getResourceOrFail(resourceId, actor, { transaction });
    await studyResourceRepository.update(resource, { ...payload, updatedBy: actor.id }, { transaction });
    await audit.log({
      actor,
      action: 'study_guides.resource_update',
      entity: 'study_guides',
      entityId: resource.subject.curriculumId,
      metadata: { resourceId: resource.id, fields: Object.keys(payload) },
      transaction,
    });
    return toStudyResourceDto(resource);
  });

const deleteResource = async (resourceId, actor) =>
  sequelize.transaction(async (transaction) => {
    const resource = await getResourceOrFail(resourceId, actor, { transaction });
    await studyResourceRepository.destroy(resource, { transaction });
    await audit.log({
      actor,
      action: 'study_guides.resource_delete',
      entity: 'study_guides',
      entityId: resource.subject.curriculumId,
      metadata: { resourceId: resource.id, title: resource.title },
      transaction,
    });
  });

const createSemesterTip = async (curriculumId, payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const curriculum = await curricula.getOrFail(curriculumId, actor, { transaction });
    const tip = await semesterTipRepository.create(
      { ...payload, curriculumId: curriculum.id, companyId: actor.companyId, createdBy: actor.id },
      { transaction }
    );
    await audit.log({
      actor,
      action: 'study_guides.tip_create',
      entity: 'study_guides',
      entityId: curriculum.id,
      metadata: { semester: payload.semester, type: payload.type },
      transaction,
    });
    return toSemesterTipDto(tip);
  });

const updateSemesterTip = async (tipId, payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const tip = await getTipOrFail(tipId, actor, { transaction });
    await semesterTipRepository.update(tip, { ...payload, updatedBy: actor.id }, { transaction });
    await audit.log({
      actor,
      action: 'study_guides.tip_update',
      entity: 'study_guides',
      entityId: tip.curriculumId,
      metadata: { tipId: tip.id, fields: Object.keys(payload) },
      transaction,
    });
    return toSemesterTipDto(tip);
  });

const deleteSemesterTip = async (tipId, actor) =>
  sequelize.transaction(async (transaction) => {
    const tip = await getTipOrFail(tipId, actor, { transaction });
    await semesterTipRepository.destroy(tip, { transaction });
    await audit.log({
      actor,
      action: 'study_guides.tip_delete',
      entity: 'study_guides',
      entityId: tip.curriculumId,
      metadata: { tipId: tip.id, title: tip.title },
      transaction,
    });
  });

module.exports = { guide, createResource, updateResource, deleteResource, createSemesterTip, updateSemesterTip, deleteSemesterTip };
