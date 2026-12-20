const { z, idParam, listQuery, email, studentCode, semester, shift, optionalUrl, optionalImage, entityId, patchBody, honeypotField } = require('./common');

const STATUS = ['activo', 'inactivo', 'en_formacion'];
const PROJECT_STATUS = ['en_curso', 'finalizado', 'propuesto'];
// Las líneas de investigación salen del catálogo: el service comprueba que existan

const text = (min, max, label) => z.string().trim().min(min, `${label} es obligatorio`).max(max, `${label} es demasiado largo`);

const socialLinks = z
  .object({ instagram: optionalUrl, github: optionalUrl, website: optionalUrl })
  .partial()
  .transform((links) => Object.fromEntries(Object.entries(links).filter(([, v]) => v)));

const seedbedFields = {
  name: text(3, 200, 'El nombre'),
  acronym: text(2, 30, 'La sigla'),
  researchLine: z.string().trim().min(1, 'Selecciona una línea de investigación').max(80, 'Máximo 80 caracteres'),
  description: text(10, 220, 'La descripción'),
  fullDescription: z.string().trim().max(5000).default(''),
  tutorUserIds: z.array(entityId).max(10).default([]),
  tutorDepartments: z.record(z.string(), z.string().trim().max(200)).optional(),
  leader: z.object({ name: text(3, 120, 'El nombre del líder'), studentCode, email }),
  status: z.enum(STATUS),
  foundedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}/, 'Fecha inválida'),
  capacity: z.coerce.number().int().positive().max(500).nullable().default(null),
  meetingSchedule: z.string().trim().max(200).default(''),
  meetingPlace: z.string().trim().max(200).default(''),
  contactEmail: email,
  socialLinks: socialLinks.default({}),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  logoUrl: optionalImage,
};

const seedbedParam = z.object({ id: entityId });

const memberBody = z.object({
  name: text(3, 120, 'El nombre'),
  studentCode,
  semester,
  // Opcional: quien administra puede no saber la jornada de un integrante que suma a mano
  shift: shift.nullable().optional(),
  email,
  role: z.string().trim().min(2).max(60).default('Investigador'),
});

const projectFields = {
  title: text(3, 200, 'El título'),
  description: z.string().trim().max(2000).default(''),
  year: z.coerce.number().int().min(2000).max(2100),
  status: z.enum(PROJECT_STATUS),
};

module.exports = {
  list: {
    query: listQuery.extend({
      researchLine: z.string().trim().max(80).optional(),
      status: z.union([z.enum(STATUS), z.literal('all')]).optional(),
    }),
  },
  get: { params: z.object({ idOrSlug: z.string().trim().min(1).max(60) }) },
  create: { body: z.object(seedbedFields) },
  update: {
    params: idParam,
    body: patchBody(seedbedFields),
  },
  byId: { params: idParam },
  addMember: { params: seedbedParam, body: memberBody },
  removeMember: { params: z.object({ id: entityId, memberId: entityId }) },
  createProject: { params: seedbedParam, body: z.object(projectFields) },
  updateProject: { params: z.object({ id: entityId, projectId: entityId }), body: patchBody(projectFields) },
  deleteProject: { params: z.object({ id: entityId, projectId: entityId }) },
  listApplications: {
    query: listQuery.extend({
      seedbedId: z.union([entityId, z.literal('all')]).optional(),
      status: z.enum(['pendiente', 'aprobada', 'rechazada', 'all']).optional(),
      shift: z.union([shift, z.literal('all')]).optional(),
    }),
  },
  apply: {
    params: seedbedParam,
    body: z.object({
      applicantName: text(3, 120, 'El nombre'),
      applicantEmail: email,
      studentCode,
      semester,
      shift,
      motivation: z.string().trim().min(40, 'Cuéntanos tu motivación (mínimo 40 caracteres)').max(600, 'Máximo 600 caracteres'),
      ...honeypotField,
    }).transform(({ website, ...rest }) => rest),  
  },
  review: {
    params: idParam,
    body: z.object({
      status: z.enum(['aprobada', 'rechazada']),
      reviewNote: z.string().trim().max(500).optional(),
    }),
  },
};
