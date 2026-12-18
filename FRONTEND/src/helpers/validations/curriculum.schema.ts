import { z } from 'zod';

const SUBJECT_CODE = /^[A-Za-z0-9-]{2,20}$/;

/** Mismas reglas que BACKEND/src/Validators/curriculum.js */
export const curriculumFormSchema = z.object({
  name: z.string().trim().min(3, 'El nombre debe tener al menos 3 caracteres').max(120),
  code: z.string().trim().regex(/^[A-Za-z0-9-]{2,40}$/, 'Usa letras, números o guiones (ej. SIS-2024)'),
  year: z.coerce.number<number>({ error: 'Indica el año de creación' }).int().min(1950, 'Año inválido').max(2100, 'Año inválido'),
  shift: z.enum(['day', 'night'], { error: 'Selecciona la jornada' }),
  description: z.string().trim().max(2000),
  isCurrent: z.boolean(),
});
export type CurriculumFormValues = z.infer<typeof curriculumFormSchema>;

export const subjectFormSchema = z.object({
  code: z.string().trim().regex(SUBJECT_CODE, 'Código inválido (2 a 20 letras, números o guiones)'),
  name: z.string().trim().min(3, 'El nombre debe tener al menos 3 caracteres').max(160),
  semester: z.coerce.number<number>({ error: 'Indica el semestre' }).int().min(1, 'Entre 1 y 12').max(12, 'Entre 1 y 12'),
  credits: z.coerce.number<number>({ error: 'Indica los créditos' }).int().min(0, 'Entre 0 y 20').max(20, 'Entre 0 y 20'),
  // Clave de un área del catálogo (editable en Catálogos)
  area: z.string().min(1, 'Selecciona un área'),
  description: z.string().trim().max(2000),
  isElective: z.boolean(),
  /** Un tema por línea. */
  syllabusSummary: z.string().max(6000),
  prerequisites: z.array(z.string()).max(20, 'Máximo 20 prerrequisitos'),
});
export type SubjectFormValues = z.infer<typeof subjectFormSchema>;

export const linesToList = (value: string): string[] =>
  [...new Set(value.split('\n').map((l) => l.trim()).filter(Boolean))];

// ─── Guía de estudio ─────────────────────────────────────────────────────────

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
