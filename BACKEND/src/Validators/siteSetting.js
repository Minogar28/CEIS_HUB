const { z, isFileUrl } = require('./common');
const { MODULES, ICONS } = require('../Shared/siteModules');
const { BUILTIN_MASCOTS, NO_MASCOT, MAX_MASCOT_GIFS } = require('../Shared/mascots');

const isLink = (v) => /^\/[\w\-/]*$/.test(v) || /^https?:\/\/\S+$/i.test(v) || /^mailto:\S+@\S+$/i.test(v);
const LINK_MESSAGE = 'Usa una ruta interna (/noticias), una URL https:// o mailto:';

/** Enlace del pie: ruta interna ("/noticias") o URL externa (https://…). */
const link = z.object({
  label: z.string().trim().min(1, 'Escribe el texto del enlace').max(60, 'Máximo 60 caracteres'),
  url: z.string().trim().max(500).refine(isLink, LINK_MESSAGE),
});

const footer = z.object({
  description: z.string().trim().max(400, 'Máximo 400 caracteres'),
  addressLines: z.array(z.string().trim().min(1).max(120)).max(4, 'Máximo 4 líneas'),
  contactEmail: z.union([z.string().trim().email('Correo inválido').max(255), z.literal('')]).default(''),
  // Canal o comunidad oficial de WhatsApp: activa el botón "Únete" del sitio
  whatsappUrl: z
    .string()
    .trim()
    .max(300)
    .refine((v) => v === '' || /^https:\/\/(www\.)?(whatsapp\.com\/channel\/|chat\.whatsapp\.com\/|wa\.me\/)\S+$/i.test(v), 'Pega el enlace del canal (https://whatsapp.com/channel/…) o de la comunidad (https://chat.whatsapp.com/…)')
    .default(''),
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

// ─── Contenido de los módulos públicos ──────────────────────────────────────
/** Foto subida, imagen incluida en el sitio ("/direccion-bienestar.png") o URL externa. */
const isImage = (v) => v === '' || isFileUrl(v) || /^\/[\w-]+\.(png|jpe?g|webp|svg)$/i.test(v) || /^https?:\/\/\S+$/i.test(v);
const text = (max) => z.string().trim().max(max, `Máximo ${max} caracteres`).default('');

const sectionItem = z.object({
  title: z.string().trim().min(1, 'Escribe el título').max(120, 'Máximo 120 caracteres'),
  description: text(600),
  url: text(500).refine((v) => v === '' || isLink(v), LINK_MESSAGE),
  image: text(500).refine(isImage, 'Imagen inválida'),
  icon: z.union([z.enum(ICONS), z.literal('')]).default(''),
  badge: text(120),
  points: z.array(z.string().trim().min(1).max(200, 'Máximo 200 caracteres')).max(8, 'Máximo 8 puntos').default([]),
});

const section = z.object({
  key: z.string().max(30),
  visible: z.boolean().default(true),
  eyebrow: text(120),
  title: text(160),
  highlight: text(120),
  subtitle: text(600),
  // Texto largo con párrafos (la historia del CEIS)
  body: text(6000),
  items: z.array(sectionItem).max(12, 'Máximo 12 elementos').default([]),
});

/** Foto de "Recuerdos": imagen obligatoria y un pie opcional. */
const memory = z.object({
  image: z.string().trim().min(1, 'Sube la foto').max(500).refine(isImage, 'Imagen inválida'),
  caption: text(160),
});

/** Animación del sitio: los GIF subidos y cuál se muestra (una incluida, uno de ellos o ninguna). */
const mascot = z
  .object({
    selected: z.string().trim().max(500),
    gifs: z
      .array(z.object({ image: z.string().trim().refine(isFileUrl, 'Sube el GIF'), name: z.string().trim().min(1).max(200) }))
      .max(MAX_MASCOT_GIFS, `Máximo ${MAX_MASCOT_GIFS} GIF`),
  })
  .refine(({ selected, gifs }) => [NO_MASCOT, ...BUILTIN_MASCOTS, ...gifs.map((g) => g.image)].includes(selected), {
    path: ['selected'],
    message: 'La animación elegida no existe',
  });

const moduleParam = z.object({ module: z.enum(MODULES, { error: 'El módulo no existe' }) });

module.exports = {
  updateFooter: { body: footer },
  updateModule: { params: moduleParam, body: z.object({ sections: z.array(section).max(20) }) },
  resetModule: { params: moduleParam },
  updateMascot: { body: mascot },
  updateMemories: { body: z.object({ photos: z.array(memory).max(60, 'Máximo 60 fotos') }) },
};
