import { z } from 'zod';
import { optionalImageSchema } from '@/helpers/media';

const optionalUrl = z
  .string()
  .trim()
  .max(255)
  .refine((v) => v === '' || /^https?:\/\/\S+$/i.test(v), 'Usa un enlace completo (https://…)');

/** Mismas reglas que BACKEND/src/Validators/boardMember.js */
export const boardMemberSchema = z.object({
  name: z.string().trim().min(3, 'El nombre debe tener al menos 3 caracteres').max(150),
  role: z.string().trim().min(3, 'Indica el cargo dentro del CEIS').max(120),
  semester: z.coerce.number<number>({ error: 'Indica el semestre' }).int().min(1, 'El semestre debe estar entre 1 y 12').max(12, 'El semestre debe estar entre 1 y 12'),
  email: z.string().trim().email('Ingresa un correo válido'),
  /** Contraseña inicial de la cuenta que se le crea (8 a 12 dígitos, como en el backend). */
  studentCode: z.string().trim().regex(/^\d{8,12}$/, 'El código debe tener entre 8 y 12 dígitos'),
  bio: z.string().trim().min(10, 'Escribe una breve biografía (mín. 10 caracteres)').max(280, 'Máximo 280 caracteres'),
  /** Foto de perfil (`/api/files/:id` o URL). Vacío = sin foto. */
  avatar: optionalImageSchema,
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  isExecutive: z.boolean(),
  /** Inactivo = se conserva en el periodo pero no aparece en la página pública. */
  isActive: z.boolean(),
});

export type BoardMemberFormValues = z.infer<typeof boardMemberSchema>;
