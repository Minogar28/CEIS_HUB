const { z, idParam } = require('./common');
const { AREA_KEYS, SUBJECT_CODE } = require('../Shared/curriculum');

const text = (min, max, label) => z.string().trim().min(min, `${label} es obligatorio`).max(max, `${label} es demasiado largo`);
const subjectCode = z.string().trim().regex(SUBJECT_CODE, 'Código inválido (2 a 20 letras, números o guiones)');

const curriculumFields = {
  name: text(3, 120, 'El nombre'),
  code: z.string().trim().regex(/^[A-Za-z0-9-]{2,40}$/, 'Código inválido (letras, números o guiones)'),
  year: z.coerce.number({ invalid_type_error: 'Indica el año' }).int().min(1950, 'Año inválido').max(2100, 'Año inválido'),
  description: z.string().trim().max(2000).default(''),
  isCurrent: z.boolean().default(true),
};

/** Misma forma que el DTO Subject del frontend. */
const subjectFields = {
  code: subjectCode,
  name: text(3, 160, 'El nombre'),
  semester: z.coerce.number({ invalid_type_error: 'Indica el semestre' }).int().min(1, 'Semestre entre 1 y 12').max(12, 'Semestre entre 1 y 12'),
  credits: z.coerce.number({ invalid_type_error: 'Indica los créditos' }).int().min(0, 'Créditos entre 0 y 20').max(20, 'Créditos entre 0 y 20'),
  area: z.enum(AREA_KEYS, { errorMap: () => ({ message: 'Selecciona un área' }) }),
  description: z.string().trim().max(2000).default(''),
  isElective: z.boolean().default(false),
  syllabusSummary: z.array(z.string().trim().min(1).max(200)).max(30).default([]),
  prerequisites: z.array(subjectCode).max(20).default([]),
};

const stripDefaults = (shape) =>
  Object.fromEntries(Object.entries(shape).map(([k, v]) => [k, v instanceof z.ZodDefault ? v.removeDefault() : v]));

const idOrCode = z.object({ idOrCode: z.string().trim().min(1).max(60) });
const subjectParams = z.object({ id: z.coerce.number().int().positive(), subjectId: z.coerce.number().int().positive() });

module.exports = {
  subjectSchema: z.object(subjectFields),
  list: { query: z.object({ current: z.enum(['true', 'false']).optional() }) },
  get: { params: idOrCode },
  byId: { params: idParam },
  create: { body: z.object(curriculumFields) },
  update: { params: idParam, body: z.object(stripDefaults(curriculumFields)).partial() },
  createSubject: { params: idParam, body: z.object(subjectFields) },
  updateSubject: { params: subjectParams, body: z.object(stripDefaults(subjectFields)).partial() },
  deleteSubject: { params: subjectParams },
  import: { params: idParam, body: z.object({ mode: z.enum(['merge', 'replace']).default('merge') }) },
};
