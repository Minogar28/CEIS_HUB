const config = require('../../Config');
const service = require('../../Services/Document');
const { contentDisposition } = require('../../Shared/files');

const list = async (req, res) => {
  // #swagger.tags = ['Documentos']
  // #swagger.summary = 'Contenido de una carpeta (sin parentId = raíz) + migas de pan'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.listFolder(req.valid.query.parentId, req.user));
};

const search = async (req, res) => {
  // #swagger.tags = ['Documentos']
  // #swagger.summary = 'Buscar en todo el árbol'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.search(req.valid.query.q, req.user));
};

const findById = async (req, res) => {
  // #swagger.tags = ['Documentos']
  // #swagger.summary = 'Detalle de un archivo o carpeta de la gestión documental'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.get(req.valid.params.id, req.user));
};

const createFolder = async (req, res) => {
  // #swagger.tags = ['Documentos']
  // #swagger.summary = 'Crear carpeta (409 FOLDER_EXISTS)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.createFolder(req.valid.body, req.user));
};

const upload = async (req, res) => {
  // #swagger.tags = ['Documentos']
  // #swagger.summary = 'Subir archivo (multipart: file, parentId, category, description)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.upload(req.file, req.valid.body, req.user));
};

const update = async (req, res) => {
  // #swagger.tags = ['Documentos']
  // #swagger.summary = 'Renombrar, recategorizar o mover'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.update(req.valid.params.id, req.valid.body, req.user));
};

const remove = async (req, res) => {
  // #swagger.tags = ['Documentos']
  // #swagger.summary = 'Eliminar (carpetas en cascada)'
  // #swagger.security = [{ bearerAuth: [] }]
  await service.remove(req.valid.params.id, req.user);
  res.status(204).end();
};

const pipe = (res, { doc, stream }, disposition) => {
  res.setHeader('Content-Type', doc.mimeType || 'application/octet-stream');
  res.setHeader('Content-Disposition', contentDisposition(disposition, doc.name));
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, no-store');
  stream.on('error', () => res.destroy());
  stream.pipe(res);
};

const download = async (req, res) => {
  // #swagger.tags = ['Documentos']
  // #swagger.summary = 'Descargar binario (proxy autenticado)'
  // #swagger.security = [{ bearerAuth: [] }]
  pipe(res, await service.download(req.valid.params.id, req.user), 'attachment');
};

const listPublic = async (req, res) => {
  // #swagger.tags = ['Documentos']
  // #swagger.summary = 'Documentos publicados en el sitio (estatutos, reglamentos…), sin sesión'
  res.json(await service.listPublic());
};

const downloadPublic = async (req, res) => {
  // #swagger.tags = ['Documentos']
  // #swagger.summary = 'Descargar un documento publicado, sin sesión'
  pipe(res, await service.downloadPublic(req.valid.params.id), 'attachment');
};

const preview = async (req, res) => {
  // #swagger.tags = ['Documentos']
  // #swagger.summary = 'Previsualización con URL firmada de vida corta (sin Authorization)'
  const result = await service.preview(req.valid.params.id, req.valid.query);
  // Embebible en <iframe>/<img> desde el frontend configurado
  const origins = config.isProduction ? config.corsOrigins.join(' ') : 'http://localhost:* http://127.0.0.1:*';
  res.removeHeader('X-Frame-Options');
  res.setHeader('Content-Security-Policy', `default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'self' ${origins}`);
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  pipe(res, result, 'inline');
};

module.exports = { list, search, findById, createFolder, upload, update, remove, download, preview, listPublic, downloadPublic };
