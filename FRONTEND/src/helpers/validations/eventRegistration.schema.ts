import { z } from 'zod';
import { requiredShiftField } from '@/helpers/shift';
import { INSTITUTIONAL_DOMAIN } from './auth.schema';

export const eventRegistrationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Ingresa tu nombre completo')
    .max(80, 'El nombre es demasiado largo'),
  email: z
    .string()
    .trim()
    .min(1, 'El correo es obligatorio')
    .email('Ingresa un correo válido')
    .refine(
      (value) => value.toLowerCase().endsWith(INSTITUTIONAL_DOMAIN),
      `Debes usar tu correo institucional (${INSTITUTIONAL_DOMAIN})`
    ),
  studentCode: z
    .string()
    .trim()
    .min(1, 'El código estudiantil es obligatorio')
    .regex(/^\d{8,12}$/, 'El código debe tener entre 8 y 12 dígitos'),
  semester: z.coerce
    .number<number>({ error: 'Selecciona tu semestre' })
    .int()
    .min(1, 'El semestre mínimo es 1')
    .max(10, 'El semestre máximo es 10'),
  shift: requiredShiftField,
  website: z.string().optional(),
});

export type EventRegistrationFormValues = z.infer<typeof eventRegistrationSchema>;
