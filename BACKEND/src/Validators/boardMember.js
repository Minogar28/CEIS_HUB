const { z, idParam, email, semester, optionalUrl, optionalImage, entityId } = require('./common');

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Usa el formato AAAA-MM-DD');
const flag = z.preprocess((v) => (v === 'true' ? true : v === 'false' ? false : v), z.boolean());

const fields = {
  periodId: entityId.optional(),
  name: z.string({ required_error: 'El nombre es obligatorio' }).trim().min(3, 'El nombre es obligatorio').max(120),
  role: z.string({ required_error: 'El cargo es obligatorio' }).trim().min(2, 'El cargo es obligatorio').max(120),
  semester,
  email,
  bio: z.string().trim().max(1000).default(''),
  avatar: optionalImage,
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  isExecutive: z.boolean().default(false),
  isActive: z.boolean().default(true),
  order: z.coerce.number().int().min(0).max(999).default(0),
};

const partial = z
  .object({
    periodId: entityId,
    name: fields.name,
    role: fields.role,
    semester,
    email,
    bio: z.string().trim().max(1000),
    avatar: optionalImage,
    githubUrl: optionalUrl,
    linkedinUrl: optionalUrl,
    isExecutive: z.boolean(),
    isActive: z.boolean(),
    order: z.coerce.number().int().min(0).max(999),
  })
  .partial();

/** Listados: sin periodId = periodo vigente. includeInactive solo lo respeta quien tiene ceis_members.read. */
const periodQuery = z.object({ periodId: entityId.optional(), includeInactive: flag.optional() });

const periodBase = z.object({
  name: z.string({ required_error: 'El nombre es obligatorio' }).trim().min(4, 'Ej. 2025-2026').max(60),
  startDate: isoDate,
  endDate: z.union([isoDate, z.literal(''), z.null()]).optional().transform((v) => v || null),
  description: z.string().trim().max(1000).default(''),
  groupPhoto: optionalImage,
  isCurrent: z.boolean().default(false),
});
const endAfterStart = (p) => !p.endDate || !p.startDate || p.endDate >= p.startDate;
const endMessage = { message: 'La fecha de fin debe ser posterior al inicio', path: ['endDate'] };

const representativeFields = {
  periodId: entityId.optional(),
  semester: z.coerce.number({ invalid_type_error: 'Selecciona un semestre' }).int().min(1, 'Entre 1 y 10').max(10, 'Entre 1 y 10'),
  shift: z.enum(['day', 'night'], { errorMap: () => ({ message: 'Selecciona la jornada' }) }),
  name: z.string({ required_error: 'El nombre es obligatorio' }).trim().min(3, 'El nombre es obligatorio').max(120),
  email: z.union([email, z.literal(''), z.null()]).optional().transform((v) => v || null),
  photo: optionalImage,
  isActive: z.boolean().default(true),
};

module.exports = {
  create: { body: z.object(fields) },
  update: { params: idParam, body: partial },
  byId: { params: idParam },
  list: { query: periodQuery },
  createPeriod: { body: periodBase.refine(endAfterStart, endMessage) },
  updatePeriod: { params: idParam, body: periodBase.partial().refine(endAfterStart, endMessage) },
  createRepresentative: { body: z.object(representativeFields) },
  updateRepresentative: {
    params: idParam,
    body: z.object({ ...representativeFields, isActive: z.boolean() }).partial(),
  },
};
