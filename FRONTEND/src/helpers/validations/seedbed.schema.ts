import { z } from 'zod';
import { optionalImageSchema } from '@/helpers/media';
import { RESEARCH_LINES } from '@/types/seedbeds.types';

const optionalUrl = z
  .string()
  .trim()
  .url('Ingresa una URL válida (incluye https://)')
  .optional()
  .or(z.literal(''));

export const seedbedSchema = z.object({
  name: z.string().trim().min(6, 'El nombre debe tener al menos 6 caracteres').max(120),
  acronym: z
    .string()
    .trim()
    .min(2, 'La sigla debe tener al menos 2 caracteres')
    .max(15, 'La sigla es demasiado larga')
    .regex(/^[A-Za-z0-9\s-]+$/, 'La sigla solo admite letras, números y guiones'),
  researchLine: z.enum(RESEARCH_LINES as [string, ...string[]], {
    errorMap: () => ({ message: 'Selecciona una línea de investigación' }),
  }),
  description: z
    .string()
    .trim()
    .min(20, 'Escribe un resumen de al menos 20 caracteres')
    .max(220, 'El resumen no debe superar 220 caracteres'),
  fullDescription: z
    .string()
    .trim()
    .min(50, 'La descripción extendida debe tener al menos 50 caracteres'),
  status: z.enum(['activo', 'inactivo', 'en_formacion']),
  foundedAt: z.string().min(1, 'Indica la fecha de fundación'),

  // Los tutores ya no son texto libre: se asignan por cuenta de usuario desde
  // una sección aparte del formulario (ver SeedbedForm.tsx), no por zod.

  leaderName: z.string().trim().min(5, 'Ingresa el nombre del estudiante líder'),
  leaderStudentCode: z
    .string()
    .trim()
    .regex(/^\d{8,12}$/, 'El código debe tener entre 8 y 12 dígitos'),
  leaderEmail: z.string().trim().email('Ingresa un correo válido'),

  // Cadena vacía = sin límite de cupos
  capacity: z
    .string()
    .trim()
    .refine((v) => v === '' || (/^\d+$/.test(v) && Number(v) > 0), 'Ingresa un número mayor a cero'),
  meetingSchedule: z.string().trim().min(4, 'Indica el horario de reunión'),
  meetingPlace: z.string().trim().min(4, 'Indica el lugar de reunión'),
  contactEmail: z.string().trim().email('Ingresa un correo válido'),

  instagram: optionalUrl,
  github: optionalUrl,
  website: optionalUrl,
  logoUrl: optionalImageSchema,

  /** Separadas por coma; se convierten a arreglo al enviar. */
  tags: z.string().trim().optional(),
});

export type SeedbedFormValues = z.infer<typeof seedbedSchema>;
