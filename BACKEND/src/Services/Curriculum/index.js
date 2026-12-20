const config = require('../../Config');
const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const { detectMimeType } = require('../../Shared/files');
const catalogs = require('../Catalog');
const repository = require('../../Repositories/Curriculum');
const resourceRepository = require('../../Repositories/StudyResource');
const sheet = require('../../Integrations/excel/curriculumSheet');
const { subjectSchema } = require('../../Validators/curriculum');
const { toCurriculumDto, subjectsDto } = require('../../Mappers/curriculum');

const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
const FIELD_LABELS = {
  code: 'Código', name: 'Nombre', semester: 'Semestre', credits: 'Créditos', area: 'Área',
  prerequisites: 'Prerrequisitos', isElective: 'Electiva', description: 'Descripción', syllabusSummary: 'Temas',
};

const companyOf = (actor) => (actor ? actor.companyId : config.companyId);
const NOT_FOUND = () => AppError.notFound('El pensum no existe.');

const getOrFail = async (id, actor, options) => {
  const curriculum = await repository.findOne({ id, companyId: actor.companyId }, options);
  if (!curriculum) throw NOT_FOUND();
  return curriculum;
};

const areaNames = (companyId, options = {}) => catalogs.namesOf('curriculum_areas', companyId, options.transaction);

const loadDto = async (id, options = {}) => {
  const curriculum = await repository.findWithSubjects({ id }, options);
  return toCurriculumDto(curriculum, await areaNames(curriculum.companyId, options));
};

const assertCodeFree = async (code, actor, exceptId, transaction) => {
  const existing = await repository.findByCode(code, actor.companyId, { transaction });
  if (existing && existing.id !== exceptId) {
    throw AppError.conflict('Ya existe un pensum con ese código.', 'CURRICULUM_EXISTS', { code: 'Este código ya está en uso.' });
  }
};

/**
 * Reglas de prerrequisitos dentro de un pensum: existen, no son la misma
 * asignatura y se cursan en un semestre anterior. Devuelve el primer error o null.
 */
const prerequisiteError = (subject, byCode) => {
  for (const code of subject.prerequisites || []) {
    if (code === subject.code) return 'Una asignatura no puede ser prerrequisito de sí misma.';
    const required = byCode.get(code);
    if (!required) return `El prerrequisito ${code} no existe en este pensum.`;
    if (Number(required.semester) >= Number(subject.semester)) {
      return `El prerrequisito ${code} debe ser de un semestre anterior (está en el ${required.semester}).`;
    }
  }
  return null;
};

// ─── Pensums ────────────────────────────────────────────────────────────────

/** Público: todos los pensums (vigentes primero) con totales. */
const list = async ({ current } = {}, actor) =>
  (await repository.findAll(companyOf(actor), { current: current === undefined ? undefined : current === 'true' })).map(toCurriculumDto);

/** Público: por id o por código, con sus asignaturas. */
const get = async (idOrCode, actor) => {
  const companyId = companyOf(actor);
  const where = /^\d+$/.test(idOrCode) ? { id: Number(idOrCode), companyId } : null;
  const curriculum = where
    ? await repository.findWithSubjects(where)
    : await repository.findByCode(idOrCode, companyId).then((c) => c && repository.findWithSubjects({ id: c.id }));
  if (!curriculum) throw NOT_FOUND();
  return toCurriculumDto(curriculum, await areaNames(companyId));
};

const create = async (payload, actor) =>
  sequelize.transaction(async (transaction) => {
    await assertCodeFree(payload.code, actor, null, transaction);
    const curriculum = await repository.create({ ...payload, companyId: actor.companyId, createdBy: actor.id }, { transaction });
    await audit.log({ actor, action: 'curricula.create', entity: 'curricula', entityId: curriculum.id, metadata: { code: payload.code }, transaction });
    return loadDto(curriculum.id, { transaction });
  });

const update = async (id, payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const curriculum = await getOrFail(id, actor, { transaction });
    if (payload.code) await assertCodeFree(payload.code, actor, curriculum.id, transaction);
    await repository.update(curriculum, { ...payload, updatedBy: actor.id }, { transaction });
    await audit.log({ actor, action: 'curricula.update', entity: 'curricula', entityId: curriculum.id, metadata: { fields: Object.keys(payload) }, transaction });
    return loadDto(curriculum.id, { transaction });
  });

const remove = async (id, actor) =>
  sequelize.transaction(async (transaction) => {
    const curriculum = await getOrFail(id, actor, { transaction });
    await repository.destroy(curriculum, { transaction });
    await audit.log({ actor, action: 'curricula.delete', entity: 'curricula', entityId: curriculum.id, metadata: { code: curriculum.code }, transaction });
  });

// ─── Asignaturas (alta manual) ──────────────────────────────────────────────

const subjectsByCode = async (curriculumId, transaction) =>
  new Map((await repository.listSubjects(curriculumId, { transaction })).map((s) => [s.code, s]));

const createSubject = async (curriculumId, payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const curriculum = await getOrFail(curriculumId, actor, { transaction });
    payload = { ...payload, area: await catalogs.assertValue('curriculum_areas', payload.area, actor.companyId, 'area', transaction) };
    const byCode = await subjectsByCode(curriculum.id, transaction);
    if (byCode.has(payload.code)) {
      throw AppError.conflict('Ya existe una asignatura con ese código en este pensum.', 'SUBJECT_EXISTS', { code: 'Código repetido en el pensum.' });
    }
    const error = prerequisiteError(payload, byCode);
    if (error) throw AppError.validation({ prerequisites: error }, error);
    const subject = await repository.createSubject(
      { ...payload, curriculumId: curriculum.id, companyId: actor.companyId, createdBy: actor.id },
      { transaction }
    );
    await audit.log({ actor, action: 'curricula.subject_create', entity: 'curricula', entityId: curriculum.id, metadata: { code: subject.code }, transaction });
    return loadDto(curriculum.id, { transaction });
  });

const updateSubject = async (curriculumId, subjectId, payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const curriculum = await getOrFail(curriculumId, actor, { transaction });
    const subject = await repository.findSubject(curriculum.id, subjectId, { transaction });
    if (!subject) throw AppError.notFound('La asignatura no existe.');
    if (payload.area !== undefined) {
      payload = { ...payload, area: await catalogs.assertValue('curriculum_areas', payload.area, actor.companyId, 'area', transaction) };
    }
    const byCode = await subjectsByCode(curriculum.id, transaction);
    byCode.delete(subject.code);

    const next = { code: subject.code, semester: subject.semester, prerequisites: subject.prerequisites, ...payload };
    if (byCode.has(next.code)) {
      throw AppError.conflict('Ya existe una asignatura con ese código en este pensum.', 'SUBJECT_EXISTS', { code: 'Código repetido en el pensum.' });
    }
    const error = prerequisiteError(next, byCode);
    if (error) throw AppError.validation({ prerequisites: error }, error);
    // Las que dependen de esta deben seguir en un semestre posterior
    const dependent = [...byCode.values()].find(
      (s) => (s.prerequisites || []).includes(subject.code) && Number(s.semester) <= Number(next.semester)
    );
    if (dependent) {
      const message = `${dependent.code} (semestre ${dependent.semester}) la tiene como prerrequisito; debe quedar en un semestre anterior.`;
      throw AppError.validation({ semester: message }, message);
    }

    const previousCode = subject.code;
    await repository.updateSubject(subject, { ...payload, updatedBy: actor.id }, { transaction });
    if (payload.code && payload.code !== previousCode) {
      await repository.renamePrerequisite(curriculum.id, previousCode, payload.code, { transaction });
    }
    await audit.log({ actor, action: 'curricula.subject_update', entity: 'curricula', entityId: curriculum.id, metadata: { code: subject.code }, transaction });
    return loadDto(curriculum.id, { transaction });
  });

const deleteSubject = async (curriculumId, subjectId, actor) =>
  sequelize.transaction(async (transaction) => {
    const curriculum = await getOrFail(curriculumId, actor, { transaction });
    const subject = await repository.findSubject(curriculum.id, subjectId, { transaction });
    if (!subject) throw AppError.notFound('La asignatura no existe.');
    await repository.destroySubject(subject, { transaction });
    await repository.removePrerequisite(curriculum.id, subject.code, { transaction });
    await audit.log({ actor, action: 'curricula.subject_delete', entity: 'curricula', entityId: curriculum.id, metadata: { code: subject.code }, transaction });
    return loadDto(curriculum.id, { transaction });
  });

// ─── Importación masiva desde Excel ─────────────────────────────────────────

/** Valida todas las filas antes de tocar la BD: o entra el archivo completo o nada. */
const validateRows = (rows, existing, mode, resolveArea) => {
  const errors = [];
  const valid = [];
  const seen = new Map();

  for (const { row, values } of rows) {
    // El área debe existir en el catálogo (se acepta su nombre o su clave)
    const area = resolveArea(values.area);
    const result = subjectSchema.safeParse({ ...values, area: area || values.area });
    if (result.success && !area) {
      errors.push({ row, column: FIELD_LABELS.area, message: `El área "${values.area}" no existe; créala en Catálogos.` });
      continue;
    }
    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const field = String(issue.path[0]);
        errors.push({ row, column: FIELD_LABELS[field] || field, message: issue.message });
      });
      continue;
    }
    if (seen.has(result.data.code)) {
      errors.push({ row, column: FIELD_LABELS.code, message: `Código repetido (también en la fila ${seen.get(result.data.code)}).` });
      continue;
    }
    seen.set(result.data.code, row);
    valid.push({ row, data: result.data });
  }

  // Conjunto final: en "replace" solo lo del archivo; en "merge" lo existente más el archivo
  const finalByCode = new Map(mode === 'merge' ? existing.map((s) => [s.code, s]) : []);
  valid.forEach(({ data }) => finalByCode.set(data.code, data));
  valid.forEach(({ row, data }) => {
    const error = prerequisiteError(data, finalByCode);
    if (error) errors.push({ row, column: FIELD_LABELS.prerequisites, message: error });
  });

  return { errors: errors.sort((a, b) => a.row - b.row), valid: valid.map((v) => v.data) };
};

const importSubjects = async (curriculumId, file, { mode, dryRun = false }, actor) => {
  if (!file) throw AppError.badRequest('Adjunta el archivo de Excel.', 'FILE_REQUIRED', { file: 'Selecciona un archivo .xlsx.' });
  if (file.size > MAX_IMPORT_BYTES) {
    throw AppError.badRequest('El archivo supera el máximo de 2 MB.', 'FILE_TOO_LARGE', { file: 'Máximo 2 MB.' });
  }
  if ((await detectMimeType(file.buffer, file.mimetype)) !== XLSX) {
    throw AppError.badRequest('El archivo debe ser un Excel .xlsx.', 'MIME_NOT_ALLOWED', { file: 'Usa la plantilla en formato .xlsx.' });
  }

  const curriculum = await getOrFail(curriculumId, actor);
  let rows;
  try {
    rows = await sheet.parse(file.buffer);
  } catch (error) {
    if (error instanceof sheet.SheetFormatError) throw AppError.badRequest(error.message, 'IMPORT_FORMAT', { file: error.message });
    throw error;
  }
  if (!rows.length) throw AppError.badRequest('El archivo no tiene asignaturas.', 'IMPORT_EMPTY', { file: 'El archivo está vacío.' });

  return sequelize.transaction(async (transaction) => {
    const existing = await repository.listSubjects(curriculum.id, { transaction });
    const resolveArea = await catalogs.resolverFor('curriculum_areas', actor.companyId, transaction);
    const { errors, valid } = validateRows(rows, existing, mode, resolveArea);
    if (errors.length) {
      throw new AppError(
        422,
        `El archivo tiene ${errors.length} error(es). Corrígelos y vuelve a importarlo; no se guardó nada.`,
        'IMPORT_INVALID',
        undefined,
        { errors: errors.slice(0, 200) }
      );
    }

    // Se actualiza por código (también en "replace") para no perder los recursos
    // de la guía de estudio de las asignaturas que siguen en el pensum.
    const base = { curriculumId: curriculum.id, companyId: actor.companyId };
    const byCode = new Map(existing.map((s) => [s.code, s]));
    const inFile = new Set(valid.map((s) => s.code));
    const removed = mode === 'replace' ? existing.filter((s) => !inFile.has(s.code)) : [];
    const resources = removed.length ? await resourceRepository.listBySubjectIds(removed.map((s) => s.id), { transaction }) : [];
    const resourcesBySubject = resources.reduce((acc, r) => acc.set(r.subjectId, (acc.get(r.subjectId) || 0) + 1), new Map());
    const updated = valid.filter((s) => byCode.has(s.code)).length;
    const created = valid.length - updated;
    const deleted = removed.length;
    const deletedResources = resources.length;

    // Vista previa: cuenta lo que pasaría (incluidas las asignaturas y recursos que se borran) sin guardar nada
    if (dryRun) {
      return {
        dryRun: true,
        created,
        updated,
        deleted,
        deletedResources,
        removedSubjects: removed.map((s) => ({ code: s.code, name: s.name, resources: resourcesBySubject.get(s.id) || 0 })),
      };
    }

    // Primero las que salen (sus recursos se borran en cascada) y luego el resto por código
    for (const subject of removed) await repository.destroySubject(subject, { transaction });
    for (const data of valid) {
      const current = byCode.get(data.code);
      if (current) await repository.updateSubject(current, { ...data, updatedBy: actor.id }, { transaction });
      else await repository.createSubject({ ...data, ...base, createdBy: actor.id }, { transaction });
    }
    await audit.log({
      actor,
      action: 'curricula.import',
      entity: 'curricula',
      entityId: curriculum.id,
      metadata: { mode, created, updated, deleted, deletedResources, file: file.originalname },
      transaction,
    });
    return { created, updated, deleted, deletedResources, curriculum: await loadDto(curriculum.id, { transaction }) };
  });
};

/** Plantilla vacía o, con id, prellenada con las asignaturas del pensum. */
const template = async (curriculumId, actor) => {
  const areas = await catalogs.entriesOf('curriculum_areas', actor.companyId);
  if (!curriculumId) return { buffer: await sheet.buildTemplate([], areas), name: 'plantilla-pensum.xlsx' };
  const curriculum = await repository.findWithSubjects({ id: curriculumId, companyId: actor.companyId });
  if (!curriculum) throw NOT_FOUND();
  return { buffer: await sheet.buildTemplate(subjectsDto(curriculum.subjects), areas), name: `pensum-${curriculum.code}.xlsx` };
};

module.exports = {
  list,
  get,
  create,
  update,
  remove,
  createSubject,
  updateSubject,
  deleteSubject,
  importSubjects,
  template,
  getOrFail,
  prerequisiteError,
};
