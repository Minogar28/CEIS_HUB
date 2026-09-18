import { z } from 'zod';
import { INSTITUTIONAL_DOMAIN } from './auth.schema';

export const contactSchema = z.object({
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
  subject: z
    .string()
    .trim()
    .min(3, 'El asunto debe tener al menos 3 caracteres')
    .max(120, 'El asunto es demasiado largo'),
  message: z
    .string()
    .trim()
    .min(10, 'El mensaje debe tener al menos 10 caracteres')
    .max(1000, 'El mensaje no puede superar los 1000 caracteres'),
  website: z.string().optional(),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
