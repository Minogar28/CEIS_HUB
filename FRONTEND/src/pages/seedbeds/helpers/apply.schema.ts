import { z } from 'zod';
import { requiredShiftField } from '@/helpers/shift';
import { INSTITUTIONAL_DOMAIN } from '@/helpers/validations/auth.schema';

export const applySchema = z.object({
  applicantName: z.string().trim().min(5, 'Ingresa tu nombre completo'),
  applicantEmail: z
    .string()
    .trim()
    .email('Ingresa un correo válido')
    .refine(
      (value) => value.toLowerCase().endsWith(INSTITUTIONAL_DOMAIN),
      `Usa tu correo institucional (${INSTITUTIONAL_DOMAIN})`
    ),
  studentCode: z
    .string()
    .trim()
    .regex(/^\d{8,12}$/, 'El código debe tener entre 8 y 12 dígitos'),
  semester: z.coerce.number<number>().int().min(1).max(10),
  shift: requiredShiftField,
  motivation: z
    .string()
    .trim()
    .min(40, 'Cuéntanos en al menos 40 caracteres por qué te interesa')
    .max(600, 'Máximo 600 caracteres'),
  website: z.string().optional(),
});

export type ApplyFormValues = z.infer<typeof applySchema>;

export const SEMESTER_OPTIONS = Array.from({ length: 10 }, (_, i) => ({
  value: String(i + 1),
  label: `Semestre ${i + 1}`,
}));
