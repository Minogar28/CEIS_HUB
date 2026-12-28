const { z, idParam, email, studentCode, semester, optionalUrl, optionalImage, entityId, isoDate, patchBody } = require('./common');
const flag = z.preprocess((v) => (v === 'true' ? true : v === 'false' ? false : v), z.boolean());

const fields = {
  periodId: entityId.optional(),
  name: z.string({ error: 'El nombre es obligatorio' }).trim().min(3, 'El nombre es obligatorio').max(120),
  role: z.string({ error: 'El cargo es obligatorio' }).trim().min(2, 'El cargo es obligatorio').max(120),
  semester,
  email,
  // Contraseña inicial de la cuenta que se le crea
  studentCode,
  bio: z.string().trim().max(1000).default(''),
  avatar: optionalImage,
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  isExecutive: z.boolean().default(false),
  isActive: z.boolean().default(true),
  order: z.coerce.number().int().min(0).max(999).default(0),
};

/** Listados: sin periodId = periodo vigente. includeInactive solo lo respeta quien tiene ceis_members.read. */
const periodQuery = z.object({ periodId: entityId.optional(), includeInactive: flag.optional() });

const periodFields = {
  name: z.string({ error: 'El nombre es obligatorio' }).trim().min(4, 'Ej. 2025-2026').max(60),
  startDate: isoDate,
  endDate: z.union([isoDate, z.literal(''), z.null()]).optional().transform((v) => v || null),
  description: z.string().trim().max(1000).default(''),
  // Varias fotos de grupo; vacías se descartan
  groupPhotos: z.array(optionalImage).max(12, 'Máximo 12 fotos').transform((list) => list.filter(Boolean)).optional(),
  isCurrent: z.boolean().default(false),
};
const endAfterStart = (p) => !p.endDate || !p.startDate || p.endDate >= p.startDate;
const endMessage = { message: 'La fecha de fin debe ser posterior al inicio', path: ['endDate'] };

const representativeFields = {
  periodId: entityId.optional(),
  semester: z.coerce.number({ error: 'Selecciona un semestre' }).int().min(1, 'Entre 1 y 10').max(10, 'Entre 1 y 10'),
  shift: z.enum(['day', 'night'], { error: 'Selecciona la jornada' }),
  name: z.string({ error: 'El nombre es obligatorio' }).trim().min(3, 'El nombre es obligatorio').max(120),
  // Si el correo aún no tiene cuenta, el servicio exige el código: es la contraseña inicial
  email,
  studentCode: studentCode.optional(),
  photo: optionalImage,
  isActive: z.boolean().default(true),
};

module.exports = {
  create: { body: z.object(fields) },
  update: { params: idParam, body: patchBody(fields) },
  byId: { params: idParam },
  list: { query: periodQuery },
  createPeriod: { body: z.object(periodFields).refine(endAfterStart, endMessage) },
  updatePeriod: { params: idParam, body: patchBody(periodFields).refine(endAfterStart, endMessage) },
  createRepresentative: { body: z.object(representativeFields) },
  updateRepresentative: { params: idParam, body: patchBody(representativeFields) },
};
