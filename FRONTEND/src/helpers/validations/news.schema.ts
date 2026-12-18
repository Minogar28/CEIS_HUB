import { z } from 'zod';
import { optionalImageSchema } from '@/helpers/media';

/** Mismas reglas que BACKEND/src/Validators/content.js (news). */
export const newsFormSchema = z.object({
  title: z.string().trim().min(5, 'El título debe tener al menos 5 caracteres').max(200),
  // Sale del catálogo de categorías (editable en Catálogos)
  category: z.string().min(1, 'Selecciona una categoría'),
  author: z.object({
    name: z.string().trim().min(3, 'Indica el autor').max(120),
    role: z.string().trim().max(120),
    avatar: optionalImageSchema,
  }),
  excerpt: z.string().trim().min(20, 'El resumen debe tener al menos 20 caracteres').max(400),
  content: z.string().trim().min(20, 'El contenido debe tener al menos 20 caracteres').max(50000),
  imageUrl: optionalImageSchema,
  isFeatured: z.boolean(),
  /** Separadas por comas. */
  tags: z.string().max(800),
  /** Una por línea: "Texto | https://…". */
  links: z
    .string()
    .max(4000)
    .refine(
      (v) =>
        v
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
          .every((l) => /^.+\|\s*https?:\/\/\S+$/i.test(l)),
      'Cada línea debe tener el formato: Texto | https://…'
    ),
});

export type NewsFormValues = z.infer<typeof newsFormSchema>;

export const parseLinks = (value: string) =>
  value
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const i = l.lastIndexOf('|');
      return { label: l.slice(0, i).trim(), url: l.slice(i + 1).trim() };
    });
