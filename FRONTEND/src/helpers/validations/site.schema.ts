import { z } from 'zod';
import { SECTION_ICONS } from '@/types/site.types';

/** Un punto por línea, sin líneas vacías. */
export const toPoints = (value: string): string[] => value.split('\n').map((p) => p.trim()).filter(Boolean);

const isLink = (v: string) => /^\/[\w\-/]*$/.test(v) || /^https?:\/\/\S+$/i.test(v) || /^mailto:\S+@\S+$/i.test(v);
const LINK_MESSAGE = 'Usa una ruta interna (/noticias), una URL https:// o mailto:';

/** Mismas reglas que BACKEND/src/Validators/siteSetting.js */
const linkSchema = z.object({
  label: z.string().trim().min(1, 'Escribe el texto del enlace').max(60),
  url: z
    .string()
    .trim()
    .max(500)
    .refine(isLink, LINK_MESSAGE),
});

export const footerFormSchema = z.object({
  description: z.string().trim().max(400, 'Máximo 400 caracteres'),
  addressLines: z.array(z.object({ value: z.string().trim().max(120) })).max(4),
  contactEmail: z.union([z.literal(''), z.string().trim().email('Correo inválido')]),
  // Misma regla que el backend: solo enlaces de canal o comunidad de WhatsApp
  whatsappUrl: z
    .string()
    .trim()
    .max(300)
    .refine(
      (v) => v === '' || /^https:\/\/(www\.)?(whatsapp\.com\/channel\/|chat\.whatsapp\.com\/|wa\.me\/)\S+$/i.test(v),
      'Pega el enlace del canal (https://whatsapp.com/channel/…) o de la comunidad (https://chat.whatsapp.com/…)'
    ),
  columns: z
    .array(z.object({ title: z.string().trim().min(1, 'Escribe el título').max(40), links: z.array(linkSchema).max(8, 'Máximo 8 enlaces') }))
    .max(3, 'Máximo 3 columnas'),
  copyright: z.string().trim().max(200),
});
export type FooterFormValues = z.infer<typeof footerFormSchema>;

// ─── Contenido de las páginas públicas ──────────────────────────────────────
const text = (max: number) => z.string().trim().max(max, `Máximo ${max} caracteres`);

/** Los puntos se editan como texto, uno por línea. */
export const moduleFormSchema = z.object({
  sections: z.array(
    z.object({
      key: z.string(),
      visible: z.boolean(),
      eyebrow: text(120),
      title: text(160),
      highlight: text(120),
      subtitle: text(600),
      body: text(6000),
      items: z
        .array(
          z.object({
            title: text(120).min(1, 'Escribe el título'),
            description: text(600),
            url: text(500).refine((v) => v === '' || isLink(v), LINK_MESSAGE),
            image: text(500),
            icon: z.union([z.enum(SECTION_ICONS), z.literal('')]),
            badge: text(120),
            points: z.string().refine((v) => toPoints(v).length <= 8, 'Máximo 8 líneas').refine((v) => toPoints(v).every((p) => p.length <= 200), 'Máximo 200 caracteres por línea'),
          })
        )
        .max(12, 'Máximo 12 elementos'),
    })
  ),
});
export type ModuleFormValues = z.infer<typeof moduleFormSchema>;
