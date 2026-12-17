const { z } = require('zod');

/** Bloques de validación compartidos. Mensajes en español: llegan al usuario en `fields`. */

const idParam = z.object({ id: z.coerce.number().int().positive({ message: 'Identificador inválido' }) });

const listQuery = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  search: z.string().trim().max(120).optional(),
  sortBy: z.string().max(40).optional(),
  sortDir: z.enum(['asc', 'desc']).optional(),
});

const email = z
  .string({ required_error: 'El correo es obligatorio' })
  .trim()
  .toLowerCase()
  .min(1, 'El correo es obligatorio')
  .email('Ingresa un correo válido')
  .max(255);

/** Misma política que FRONTEND/src/helpers/validations/auth.schema.ts */
const password = z
  .string({ required_error: 'La contraseña es obligatoria' })
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .max(128, 'La contraseña es demasiado larga')
  .regex(/[a-z]/, 'Debe incluir al menos una letra minúscula')
  .regex(/[A-Z]/, 'Debe incluir al menos una letra mayúscula')
  .regex(/[0-9]/, 'Debe incluir al menos un número');

const studentCode = z.string().trim().regex(/^\d{8,12}$/, 'El código debe tener entre 8 y 12 dígitos');

const semester = z.coerce
  .number({ invalid_type_error: 'Selecciona un semestre' })
  .int()
  .min(1, 'El semestre mínimo es 1')
  .max(12, 'El semestre máximo es 12');

const personName = (label = 'El nombre') =>
  z.string().trim().min(2, `${label} es obligatorio`).max(100, `${label} es demasiado largo`);

const optionalUrl = z
  .union([z.string().trim().url('Ingresa una URL válida').max(500), z.literal('')])
  .optional()
  .nullable()
  .transform((v) => (v ? v : null));

/**
 * Imagen: URL externa o una foto subida a /api/files (ruta relativa a la API).
 * Mismo criterio que FRONTEND/src/helpers/media.ts.
 */
const optionalImage = z
  .union([
    z.string().trim().url('Ingresa una URL válida').max(500),
    z.string().trim().regex(/^\/api\/files\/\d+$/, 'Imagen inválida'),
    z.literal(''),
  ])
  .optional()
  .nullable()
  .transform((v) => (v ? v : null));

/** Id numérico que puede llegar como string ("12") desde el frontend. */
const entityId = z.coerce.number().int().positive();

/** Campo honeypot: se acepta para no romper el formulario, el middleware ya lo revisó. */
const honeypotField = { website: z.string().optional() };

module.exports = {
  z,
  idParam,
  listQuery,
  email,
  password,
  studentCode,
  semester,
  personName,
  optionalUrl,
  optionalImage,
  entityId,
  honeypotField,
};
