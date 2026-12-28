const config = require('../../Config');
const service = require('../../Services/MediaFile');
const { contentDisposition, PREVIEWABLE, GIF_MIME_TYPE } = require('../../Shared/files');

const uploadImage = async (req, res) => {
  // #swagger.tags = ['Archivos']
  // #swagger.summary = 'Subir una foto (PNG/JPG/WebP, máx. 5 MB) → { url } para avatar, logoUrl o imageUrl'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.uploadImage(req.file, req.user));
};

const uploadAnimation = async (req, res) => {
  // #swagger.tags = ['Archivos']
  // #swagger.summary = 'Subir un GIF para la animación del sitio (máx. 5 MB, settings.update) → { url }'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.uploadAnimation(req.file, req.user));
};

const listAttachments = async (req, res) => {
  // #swagger.tags = ['Archivos']
  // #swagger.summary = 'Adjuntos públicos de una noticia, evento o semillero'
  res.json(await service.listAttachments(req.valid.query, config.companyId));
};

const uploadAttachment = async (req, res) => {
  // #swagger.tags = ['Archivos']
  // #swagger.summary = 'Adjuntar PDF/Word/Excel/PowerPoint (multipart: file, entity, entityId)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.uploadAttachment(req.file, req.valid.body, req.user));
};

const removeAttachment = async (req, res) => {
  // #swagger.tags = ['Archivos']
  // #swagger.summary = 'Eliminar un adjunto propio que aún no se usa'
  // #swagger.security = [{ bearerAuth: [] }]
  await service.removeAttachment(req.valid.params.id, req.user);
  res.status(204).end();
};

const open = async (req, res) => {
  // #swagger.tags = ['Archivos']
  // #swagger.summary = 'Binario público de una foto o adjunto (?download=1 fuerza descarga)'
  const { file, stream } = await service.open(req.valid.params.id);
  const inline = !req.valid.query.download && [...PREVIEWABLE, GIF_MIME_TYPE].includes(file.mimeType);
  res.setHeader('Content-Type', file.mimeType);
  res.setHeader('Content-Disposition', contentDisposition(inline ? 'inline' : 'attachment', file.name));
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  // El contenido de un id nunca cambia: reemplazar una foto genera otro id
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  stream.on('error', () => res.destroy());
  stream.pipe(res);
};

module.exports = { uploadImage, uploadAnimation, listAttachments, uploadAttachment, removeAttachment, open };
