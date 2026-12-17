const { z, idParam, entityId } = require('./common');

const CATEGORIES = ['Estatutos', 'Reglamentos', 'Actas', 'Guías', 'Convocatorias', 'Semilleros', 'General'];

/** '' o ausente = raíz. Llega como string en multipart y como string|null en JSON. */
const parentId = z
  .union([entityId, z.literal(''), z.null()])
  .optional()
  .transform((v) => (v ? v : null));

const name = z.string().trim().min(1, 'El nombre es obligatorio').max(200, 'El nombre es demasiado largo');

module.exports = {
  list: { query: z.object({ parentId }) },
  search: { query: z.object({ q: z.string().trim().max(120).default('') }) },
  byId: { params: idParam },
  createFolder: { body: z.object({ name, parentId }) },
  upload: {
    body: z.object({
      parentId,
      category: z.union([z.enum(CATEGORIES), z.literal('')]).optional(),
      description: z.string().trim().max(500).optional(),
    }),
  },
  update: {
    params: idParam,
    body: z
      .object({
        name,
        category: z.union([z.enum(CATEGORIES), z.literal(''), z.null()]),
        description: z.string().trim().max(500).nullable(),
        parentId: z.union([entityId, z.literal(''), z.null()]).transform((v) => (v ? v : null)),
      })
      .partial(),
  },
  preview: {
    params: idParam,
    query: z.object({ exp: z.coerce.number().int(), sig: z.string().max(100) }),
  },
};
