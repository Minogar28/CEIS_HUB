const { z, idParam, listQuery, email, studentCode, semester, optionalUrl, optionalImage, entityId, honeypotField } = require('./common');

const NEWS_CATEGORIES = ['Académico', 'CEIS', 'Convocatorias', 'Facultad', 'Investigación'];
const EVENT_TYPES = ['Congreso', 'Hackathon', 'Taller', 'Asamblea', 'Torneo'];
const EVENT_STATUS = ['open', 'closed', 'finished'];
const CONTACT_STATUS = ['nuevo', 'leido', 'archivado'];

const text = (min, max, label) => z.string().trim().min(min, `${label} es obligatorio`).max(max, `${label} es demasiado largo`);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida (AAAA-MM-DD)');
const tags = z.array(z.string().trim().min(1).max(40)).max(20);
const idOrSlug = z.object({ idOrSlug: z.string().trim().min(1).max(220) });

// ─── Noticias ───────────────────────────────────────────────────────────────
const newsFields = {
  title: text(5, 200, 'El título'),
  category: z.enum(NEWS_CATEGORIES, { errorMap: () => ({ message: 'Selecciona una categoría' }) }),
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
  type: z.enum(EVENT_TYPES, { errorMap: () => ({ message: 'Selecciona un tipo de evento' }) }),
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

const stripDefaults = (shape) =>
  Object.fromEntries(Object.entries(shape).map(([k, v]) => [k, v instanceof z.ZodDefault ? v.removeDefault() : v]));

module.exports = {
  news: {
    list: {
      query: listQuery.extend({
        category: z.union([z.enum(NEWS_CATEGORIES), z.literal('all'), z.literal('Todas')]).optional()
          .transform((v) => (v === 'Todas' ? 'all' : v)),
        featured: z.enum(['true', 'false']).optional().transform((v) => (v === undefined ? undefined : v === 'true')),
      }),
    },
    get: { params: idOrSlug },
    create: { body: z.object(newsFields) },
    update: { params: idParam, body: z.object(stripDefaults(newsFields)).partial() },
    byId: { params: idParam },
  },
  events: {
    list: {
      query: listQuery.extend({
        type: z.union([z.enum(EVENT_TYPES), z.literal('all'), z.literal('Todos')]).optional()
          .transform((v) => (v === 'Todos' ? 'all' : v)),
        status: z.union([z.enum(EVENT_STATUS), z.literal('all')]).optional(),
        tab: z.enum(['upcoming', 'past']).optional(),
      }),
    },
    get: { params: idOrSlug },
    create: { body: z.object(eventFields) },
    update: { params: idParam, body: z.object(stripDefaults(eventFields)).partial() },
    byId: { params: idParam },
    register: {
      params: z.object({ id: entityId }),
      body: z
        .object({ name: text(3, 120, 'El nombre'), email, studentCode, semester, ...honeypotField })
        .transform(({ website, ...rest }) => rest), // eslint-disable-line no-unused-vars
    },
    registrations: { params: idParam, query: listQuery },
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
        .transform(({ website, ...rest }) => rest), // eslint-disable-line no-unused-vars
    },
    list: { query: listQuery.extend({ status: z.union([z.enum(CONTACT_STATUS), z.literal('all')]).optional() }) },
    update: { params: idParam, body: z.object({ status: z.enum(CONTACT_STATUS) }) },
  },
};
