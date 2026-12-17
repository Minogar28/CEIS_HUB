const { z } = require('./common');

/** Enlace del pie: ruta interna ("/noticias") o URL externa (https://…). */
const link = z.object({
  label: z.string().trim().min(1, 'Escribe el texto del enlace').max(60, 'Máximo 60 caracteres'),
  url: z
    .string()
    .trim()
    .max(500)
    .refine((v) => /^\/[\w\-/]*$/.test(v) || /^https?:\/\/\S+$/i.test(v) || /^mailto:\S+@\S+$/i.test(v), 'Usa una ruta interna (/noticias), una URL https:// o mailto:'),
});

const footer = z.object({
  description: z.string().trim().max(400, 'Máximo 400 caracteres'),
  addressLines: z.array(z.string().trim().min(1).max(120)).max(4, 'Máximo 4 líneas'),
  contactEmail: z.union([z.string().trim().email('Correo inválido').max(255), z.literal('')]).default(''),
  columns: z
    .array(
      z.object({
        title: z.string().trim().min(1, 'Escribe el título de la columna').max(40),
        links: z.array(link).max(8, 'Máximo 8 enlaces por columna'),
      })
    )
    .max(3, 'Máximo 3 columnas de enlaces'),
  copyright: z.string().trim().max(200),
});

module.exports = { footerSchema: footer, updateFooter: { body: footer } };
