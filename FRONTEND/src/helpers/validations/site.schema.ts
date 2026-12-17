import { z } from 'zod';

/** Mismas reglas que BACKEND/src/Validators/siteSetting.js */
const linkSchema = z.object({
  label: z.string().trim().min(1, 'Escribe el texto del enlace').max(60),
  url: z
    .string()
    .trim()
    .regex(/^(\/[^\s]*|https:\/\/[^\s]+|mailto:[^\s]+)$/, 'Usa una ruta interna (/noticias), https:// o mailto:'),
});

export const footerFormSchema = z.object({
  description: z.string().trim().max(400, 'Máximo 400 caracteres'),
  addressLines: z.array(z.object({ value: z.string().trim().max(120) })).max(4),
  contactEmail: z.union([z.literal(''), z.string().trim().email('Correo inválido')]),
  columns: z
    .array(z.object({ title: z.string().trim().min(1, 'Escribe el título').max(40), links: z.array(linkSchema).max(8, 'Máximo 8 enlaces') }))
    .max(3, 'Máximo 3 columnas'),
  copyright: z.string().trim().max(200),
});
export type FooterFormValues = z.infer<typeof footerFormSchema>;
