const { z } = require('./common');

const folderId = z.string().trim().regex(/^[\w-]{10,120}$/, 'Copia el id desde la URL de la carpeta (…/folders/<id>)');
const optionalFolder = z.union([folderId, z.literal(''), z.null()]).optional();

const update = {
  body: z
    .object({
      clientId: z.union([z.string().trim().regex(/^[\w.-]+\.apps\.googleusercontent\.com$/, 'Debe terminar en .apps.googleusercontent.com'), z.literal('')]).optional(),
      clientSecret: z.string().trim().min(10, 'El secreto parece incompleto').max(200).optional(),
      rootFolderId: optionalFolder,
      documentsFolderId: optionalFolder,
      formsFolderId: optionalFolder,
    })
    .strict(),
};

const callback = {
  query: z.object({
    code: z.string().max(2000).optional(),
    state: z.string().max(2000).optional(),
    error: z.string().max(200).optional(),
    scope: z.string().max(2000).optional(),
    authuser: z.string().max(10).optional(),
    prompt: z.string().max(50).optional(),
    hd: z.string().max(200).optional(),
  }),
};

const files = { query: z.object({ folderId }) };

const createDocument = {
  body: z.object({
    title: z.string().trim().min(3, 'El título es obligatorio').max(200, 'El título es demasiado largo'),
    kind: z.enum(['document', 'spreadsheet', 'presentation'], { error: 'Elige el tipo de archivo' }),
    folderId: folderId.optional(),
    content: z.string().max(100000, 'El texto inicial es demasiado largo').optional(),
  }),
};

module.exports = { update, callback, files, createDocument };
