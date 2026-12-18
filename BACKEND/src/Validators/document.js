const { z, idParam, entityId } = require('./common');

// Las categorías salen del catálogo: el service comprueba que existan
const category = z.string().trim().max(80, 'Máximo 80 caracteres');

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
      category: category.optional(),
      description: z.string().trim().max(500).optional(),
    }),
  },
  update: {
    params: idParam,
    body: z
      .object({
        name,
        category: z.union([category, z.null()]),
        description: z.string().trim().max(500).nullable(),
        isPublic: z.boolean(),
        parentId: z.union([entityId, z.literal(''), z.null()]).transform((v) => (v ? v : null)),
      })
      .partial(),
  },
  preview: {
    params: idParam,
    query: z.object({ exp: z.coerce.number().int(), sig: z.string().max(100) }),
  },
};
