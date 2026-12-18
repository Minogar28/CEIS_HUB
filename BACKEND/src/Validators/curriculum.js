const { z, idParam, patchBody, optionalUrl, semester } = require('./common');
const { SUBJECT_CODE } = require('../Shared/curriculum');

const text = (min, max, label) => z.string().trim().min(min, `${label} es obligatorio`).max(max, `${label} es demasiado largo`);
const subjectCode = z.string().trim().regex(SUBJECT_CODE, 'Código inválido (2 a 20 letras, números o guiones)');

const curriculumFields = {
  name: text(3, 120, 'El nombre'),
  code: z.string().trim().regex(/^[A-Za-z0-9-]{2,40}$/, 'Código inválido (letras, números o guiones)'),
  year: z.coerce.number({ error: 'Indica el año de creación' }).int().min(1950, 'Año inválido').max(2100, 'Año inválido'),
  shift: z.enum(['day', 'night'], { error: 'Selecciona la jornada' }).default('day'),
  description: z.string().trim().max(2000).default(''),
  isCurrent: z.boolean().default(true),
};

/** Misma forma que el DTO Subject del frontend. */
const subjectFields = {
  code: subjectCode,
  name: text(3, 160, 'El nombre'),
  semester: z.coerce.number({ error: 'Indica el semestre' }).int().min(1, 'Semestre entre 1 y 12').max(12, 'Semestre entre 1 y 12'),
  credits: z.coerce.number({ error: 'Indica los créditos' }).int().min(0, 'Créditos entre 0 y 20').max(20, 'Créditos entre 0 y 20'),
  // El área sale del catálogo: el service comprueba que exista
  area: z.string().trim().min(1, 'Selecciona un área').max(60),
  description: z.string().trim().max(2000).default(''),
  isElective: z.boolean().default(false),
  syllabusSummary: z.array(z.string().trim().min(1).max(200)).max(30).default([]),
  prerequisites: z.array(subjectCode).max(20).default([]),
};

const idOrCode = z.object({ idOrCode: z.string().trim().min(1).max(60) });
const subjectParams = z.object({ id: z.coerce.number().int().positive(), subjectId: z.coerce.number().int().positive() });

// ─── Guía de estudio ─────────────────────────────────────────────────────────

const RESOURCE_TYPES = ['video', 'lectura', 'tip', 'herramienta', 'otro'];
const resourceType = z.enum(RESOURCE_TYPES, { error: 'Tipo de recurso inválido' });

const resourceFields = {
  type: resourceType,
  title: text(3, 160, 'El título'),
  url: optionalUrl,
  description: z.string().trim().max(2000).default(''),
  order: z.coerce.number().int().min(0, 'Orden inválido').max(999).default(0),
};

const tipFields = {
  semester,
  type: resourceType.default('tip'),
  title: text(3, 160, 'El título'),
  url: optionalUrl,
  description: z.string().trim().max(2000).default(''),
  order: z.coerce.number().int().min(0, 'Orden inválido').max(999).default(0),
};

const subjectIdParam = z.object({ subjectId: z.coerce.number().int().positive({ message: 'Identificador inválido' }) });
const resourceParams = z.object({ resourceId: z.coerce.number().int().positive({ message: 'Identificador inválido' }) });
const tipParams = z.object({ tipId: z.coerce.number().int().positive({ message: 'Identificador inválido' }) });
const guideQuery = z.object({ semester: z.coerce.number().int().min(1).max(12, 'Semestre entre 1 y 12').optional() });

module.exports = {
  subjectSchema: z.object(subjectFields),
  list: { query: z.object({ current: z.enum(['true', 'false']).optional() }) },
  get: { params: idOrCode },
  byId: { params: idParam },
  create: { body: z.object(curriculumFields) },
  update: { params: idParam, body: patchBody(curriculumFields) },
  createSubject: { params: idParam, body: z.object(subjectFields) },
  updateSubject: { params: subjectParams, body: patchBody(subjectFields) },
  deleteSubject: { params: subjectParams },
  import: { params: idParam, body: z.object({ mode: z.enum(['merge', 'replace']).default('merge') }) },
  guide: { params: idOrCode, query: guideQuery },
  createResource: { params: subjectIdParam, body: z.object(resourceFields) },
  updateResource: { params: resourceParams, body: patchBody(resourceFields) },
  deleteResource: { params: resourceParams },
  createSemesterTip: { params: idParam, body: z.object(tipFields) },
  updateSemesterTip: { params: tipParams, body: patchBody(tipFields) },
  deleteSemesterTip: { params: tipParams },
};
