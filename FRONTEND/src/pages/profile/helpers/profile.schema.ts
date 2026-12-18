import { z } from 'zod';
import { personName } from '@/helpers/validations/auth.schema';

/** Mismas reglas que updateProfile en BACKEND/src/Validators/auth.js */
export const profileSchema = z.object({
  firstName: personName('Ingresa tus nombres'),
  lastName: personName('Ingresa tus apellidos'),
  phone: z
    .string()
    .trim()
    .max(20, 'Máximo 20 caracteres')
    .regex(/^[\d\s()+-]*$/, 'Solo números, espacios y + ( ) -'),
  semester: z.string(),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
