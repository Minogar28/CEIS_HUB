import { z } from 'zod';

/** URL externa válida o vacía (el backend la guarda como null). */
const optionalLink = z
  .string()
  .trim()
  .max(500, 'La URL es demasiado larga')
  .refine((v) => v === '' || /^https?:\/\//i.test(v), 'Debe empezar por http:// o https://');

export const studyResourceFormSchema = z.object({
  type: z.enum(['video', 'lectura', 'tip', 'herramienta', 'otro'], { error: 'Selecciona un tipo' }),
  title: z.string().trim().min(3, 'El título debe tener al menos 3 caracteres').max(160),
  url: optionalLink,
  description: z.string().trim().max(2000),
  order: z.coerce.number<number>({ error: 'Indica el orden' }).int().min(0, 'Orden inválido').max(999),
});
export type StudyResourceFormValues = z.infer<typeof studyResourceFormSchema>;

export const semesterTipFormSchema = studyResourceFormSchema.extend({
  semester: z.coerce.number<number>({ error: 'Selecciona el semestre' }).int().min(1, 'Entre 1 y 12').max(12, 'Entre 1 y 12'),
});
export type SemesterTipFormValues = z.infer<typeof semesterTipFormSchema>;
