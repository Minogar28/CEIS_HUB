const { z, idParam, patchBody, optionalUrl, semester } = require('./common');

const text = (min, max, label) => z.string().trim().min(min, `${label} es obligatorio`).max(max, `${label} es demasiado largo`);
const idOrCode = z.object({ idOrCode: z.string().trim().min(1).max(60) });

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
  RESOURCE_TYPES,
  guide: { params: idOrCode, query: guideQuery },
  createResource: { params: subjectIdParam, body: z.object(resourceFields) },
  updateResource: { params: resourceParams, body: patchBody(resourceFields) },
  deleteResource: { params: resourceParams },
  createSemesterTip: { params: idParam, body: z.object(tipFields) },
  updateSemesterTip: { params: tipParams, body: patchBody(tipFields) },
  deleteSemesterTip: { params: tipParams },
};
