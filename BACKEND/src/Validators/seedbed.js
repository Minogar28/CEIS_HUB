const { z, idParam, listQuery, email, studentCode, semester, optionalUrl, optionalImage, entityId, honeypotField } = require('./common');

const STATUS = ['activo', 'inactivo', 'en_formacion'];
const PROJECT_STATUS = ['en_curso', 'finalizado', 'propuesto'];
const RESEARCH_LINES = [
  'Ingeniería de Software',
  'Inteligencia Artificial',
  'Ciencia de Datos',
  'Redes y Telecomunicaciones',
  'Ciberseguridad',
  'Sistemas Embebidos',
  'Realidad Extendida',
  'Informática Educativa',
];

const text = (min, max, label) => z.string().trim().min(min, `${label} es obligatorio`).max(max, `${label} es demasiado largo`);

const seedbedFields = {
  name: text(3, 200, 'El nombre'),
  acronym: text(2, 30, 'La sigla'),
  researchLine: z.enum(RESEARCH_LINES, { errorMap: () => ({ message: 'Selecciona una línea de investigación' }) }),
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
  socialLinks: z
    .object({ instagram: optionalUrl, github: optionalUrl, website: optionalUrl })
    .partial()
    .default({})
    .transform((links) => Object.fromEntries(Object.entries(links).filter(([, v]) => v))),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  logoUrl: optionalImage,
};

const seedbedParam = z.object({ id: entityId });

const memberBody = z.object({
  name: text(3, 120, 'El nombre'),
  studentCode,
  semester,
  email,
  role: z.string().trim().min(2).max(60).default('Investigador'),
});

const projectBody = z.object({
  title: text(3, 200, 'El título'),
  description: z.string().trim().max(2000).default(''),
  year: z.coerce.number().int().min(2000).max(2100),
  status: z.enum(PROJECT_STATUS),
});

module.exports = {
  list: {
    query: listQuery.extend({
      researchLine: z.union([z.enum(RESEARCH_LINES), z.literal('all')]).optional(),
      status: z.union([z.enum(STATUS), z.literal('all')]).optional(),
    }),
  },
  get: { params: z.object({ idOrSlug: z.string().trim().min(1).max(60) }) },
  create: { body: z.object(seedbedFields) },
  update: {
    params: idParam,
    body: z
      .object({
        ...seedbedFields,
        fullDescription: z.string().trim().max(5000),
        tutorUserIds: z.array(entityId).max(10),
        capacity: z.coerce.number().int().positive().max(500).nullable(),
        meetingSchedule: z.string().trim().max(200),
        meetingPlace: z.string().trim().max(200),
        tags: z.array(z.string().trim().min(1).max(40)).max(20),
      })
      .partial(),
  },
  byId: { params: idParam },
  addMember: { params: seedbedParam, body: memberBody },
  removeMember: { params: z.object({ id: entityId, memberId: entityId }) },
  createProject: { params: seedbedParam, body: projectBody },
  updateProject: { params: z.object({ id: entityId, projectId: entityId }), body: projectBody.partial() },
  deleteProject: { params: z.object({ id: entityId, projectId: entityId }) },
  listApplications: {
    query: listQuery.extend({
      seedbedId: z.union([entityId, z.literal('all')]).optional(),
      status: z.enum(['pendiente', 'aprobada', 'rechazada', 'all']).optional(),
    }),
  },
  apply: {
    params: seedbedParam,
    body: z.object({
      applicantName: text(3, 120, 'El nombre'),
      applicantEmail: email,
      studentCode,
      semester,
      motivation: z.string().trim().min(40, 'Cuéntanos tu motivación (mínimo 40 caracteres)').max(600, 'Máximo 600 caracteres'),
      ...honeypotField,
    }).transform(({ website, ...rest }) => rest), // eslint-disable-line no-unused-vars
  },
  review: {
    params: idParam,
    body: z.object({
      status: z.enum(['aprobada', 'rechazada']),
      reviewNote: z.string().trim().max(500).optional(),
    }),
  },
};
