const {
  z, idParam, listQuery, email, studentCode, semester, shift, optionalUrl, optionalImage, entityId, isoDate, patchBody, honeypotField,
} = require('./common');

// Categorías y tipos salen del catálogo (institucional.catalogos): el service comprueba que existan
const EVENT_STATUS = ['open', 'closed', 'finished'];
const CONTACT_STATUS = ['nuevo', 'leido', 'archivado'];

const text = (min, max, label) => z.string().trim().min(min, `${label} es obligatorio`).max(max, `${label} es demasiado largo`);
/** Rango del calendario: registros que tocan algún día entre `from` y `to` (inclusive). */
const dateRange = { from: isoDate.optional(), to: isoDate.optional() };
const tags = z.array(z.string().trim().min(1).max(40)).max(20);
const idOrSlug = z.object({ idOrSlug: z.string().trim().min(1).max(220) });

// ─── Noticias ───────────────────────────────────────────────────────────────
const newsFields = {
  title: text(5, 200, 'El título'),
  category: z.string().trim().min(1, 'Selecciona una categoría').max(80, 'Máximo 80 caracteres'),
  publishedAt: z.string().datetime({ offset: true, message: 'Fecha inválida' }).optional(),
  author: z.object({ name: text(3, 120, 'El autor'), role: z.string().trim().max(120).default(''), avatar: optionalImage }),
  excerpt: text(20, 400, 'El resumen'),
  content: text(20, 50000, 'El contenido'),
  imageUrl: optionalImage,
  isFeatured: z.boolean().default(false),
  tags: tags.default([]),
  links: z.array(z.object({ label: text(1, 120, 'La etiqueta'), url: z.string().trim().url('URL inválida').max(500) })).max(10).default([]),
};

// ─── Eventos ────────────────────────────────────────────────────────────────
const eventFields = {
  title: text(5, 200, 'El título'),
  type: z.string().trim().min(1, 'Selecciona un tipo de evento').max(80, 'Máximo 80 caracteres'),
  status: z.enum(EVENT_STATUS).default('open'),
  startDate: isoDate,
  endDate: isoDate.nullable().optional(),
  time: z.string().trim().max(60).default(''),
  location: z.string().trim().max(200).default(''),
  isVirtual: z.boolean().default(false),
  virtualLink: optionalUrl,
  description: text(10, 400, 'La descripción'),
  fullDescription: z.string().trim().max(20000).default(''),
  imageUrl: optionalImage,
  capacity: z.coerce.number().int().positive().max(100000).nullable().optional(),
  speaker: z
    .object({ name: text(2, 120, 'El nombre del ponente'), role: z.string().trim().max(120).default(''), organization: z.string().trim().max(120).optional() })
    .nullable()
    .optional(),
  requirements: z.array(z.string().trim().min(1).max(200)).max(20).default([]),
  tags: tags.default([]),
};

module.exports = {
  news: {
    list: {
      query: listQuery.extend({
        category: z.string().trim().max(80).optional()
          .transform((v) => (v === 'Todas' ? 'all' : v)),
        ...dateRange,
        featured: z.enum(['true', 'false']).optional().transform((v) => (v === undefined ? undefined : v === 'true')),
      }),
    },
    get: { params: idOrSlug },
    create: { body: z.object(newsFields) },
    update: { params: idParam, body: patchBody(newsFields) },
    byId: { params: idParam },
  },
  events: {
    list: {
      query: listQuery.extend({
        type: z.string().trim().max(80).optional()
          .transform((v) => (v === 'Todos' ? 'all' : v)),
        status: z.union([z.enum(EVENT_STATUS), z.literal('all')]).optional(),
        tab: z.enum(['upcoming', 'past']).optional(),
        ...dateRange,
      }),
    },
    get: { params: idOrSlug },
    create: { body: z.object(eventFields) },
    update: { params: idParam, body: patchBody(eventFields) },
    byId: { params: idParam },
    register: {
      params: z.object({ id: entityId }),
      body: z
        .object({ name: text(3, 120, 'El nombre'), email, studentCode, semester, shift, ...honeypotField })
        .transform(({ website, ...rest }) => rest),  
    },
    registrations: { params: idParam, query: listQuery.extend({ shift: z.union([shift, z.literal('all')]).optional() }) },
  },
  contact: {
    submit: {
      body: z
        .object({
          name: text(3, 120, 'El nombre'),
          email,
          subject: text(3, 160, 'El asunto'),
          message: text(10, 1000, 'El mensaje'),
          ...honeypotField,
        })
        .transform(({ website, ...rest }) => rest),  
    },
    list: { query: listQuery.extend({ status: z.union([z.enum(CONTACT_STATUS), z.literal('all')]).optional() }) },
    update: { params: idParam, body: z.object({ status: z.enum(CONTACT_STATUS) }) },
  },
};
