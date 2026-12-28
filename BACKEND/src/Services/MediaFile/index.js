const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const logger = require('../../Shared/logger');
const storage = require('../../Integrations/storage');
const { hasPermission } = require('../../Shared/authorization');
const { PERMISSIONS: P } = require('../../Shared/permissions');
const {
  detectMimeType,
  detectGif,
  sanitizeFileName,
  IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  GIF_MIME_TYPE,
  ATTACHMENT_MIME_TYPES,
} = require('../../Shared/files');
const { FILE_URL } = require('../../Shared/fileUrl');
const { stripImageMetadata } = require('../../Shared/imageMetadata');
const repository = require('../../Repositories/MediaFile');
const { toMediaFileDto } = require('../../Mappers/mediaFile');
const seedbedPolicy = require('../Seedbed/policy');

/** Máximo de adjuntos por registro: evita que una noticia se convierta en un repositorio. */
const MAX_ATTACHMENTS = 10;

const NOT_FOUND = () => AppError.notFound('El archivo no existe.');

/** Quién puede editar los adjuntos de cada tipo de registro. */
const canEditEntity = (actor, entity, entityId) => {
  if (actor.isSuperadmin) return true;
  if (entity === 'news') return hasPermission(actor, P.NEWS_CREATE) || hasPermission(actor, P.NEWS_UPDATE);
  if (entity === 'events') return hasPermission(actor, P.EVENTS_CREATE) || hasPermission(actor, P.EVENTS_UPDATE);
  return seedbedPolicy.canManageSeedbed(actor, entityId);
};

const fileName = (file) => sanitizeFileName(Buffer.from(file.originalname, 'latin1').toString('utf8'));

/** Valida el tipo real (magic numbers), guarda el binario y registra la fila. Compensa si falla la BD. */
const store = async (file, { usage, allowed, maxBytes, detect = detectMimeType, hint, entity = null, entityId = null }, actor) => {
  if (!file) throw AppError.badRequest('Debes adjuntar un archivo.', 'FILE_REQUIRED', { file: 'Selecciona un archivo.' });
  if (file.size > maxBytes) {
    const mb = Math.round(maxBytes / 1024 / 1024);
    throw AppError.badRequest(`El archivo supera el máximo de ${mb} MB.`, 'FILE_TOO_LARGE', { file: `Máximo ${mb} MB.` });
  }
  const mimeType = detect(file.buffer, file.mimetype);
  if (!mimeType || !allowed.includes(mimeType)) {
    throw AppError.badRequest(`El tipo de archivo no está permitido. ${hint}`, 'MIME_NOT_ALLOWED', { file: hint });
  }

  const name = fileName(file);
  // Las fotos de celular llevan la ubicación en sus metadatos: no se publican
  const buffer = usage === 'imagen' ? stripImageMetadata(file.buffer, mimeType) : file.buffer;
  const externalId = await storage.upload({ buffer, name, mimeType, parentExternalId: null });
  try {
    return await sequelize.transaction(async (transaction) => {
      if (entity) {
        const count = await repository.countAttachments(entity, entityId, { transaction });
        if (count >= MAX_ATTACHMENTS) {
          throw AppError.conflict(`Solo se permiten ${MAX_ATTACHMENTS} adjuntos por registro.`, 'ATTACHMENTS_LIMIT');
        }
      }
      const created = await repository.create(
        { externalId, name, mimeType, size: buffer.length, usage, entity, entityId, companyId: actor.companyId, createdBy: actor.id },
        { transaction }
      );
      await audit.log({ actor, action: `files.upload_${usage}`, entity: 'files', entityId: created.id, metadata: { name, entity, entityId }, transaction });
      return toMediaFileDto(created);
    });
  } catch (error) {
    await storage.remove(externalId).catch(() => {});
    throw error;
  }
};

const uploadImage = (file, actor) =>
  store(file, { usage: 'imagen', allowed: IMAGE_MIME_TYPES, maxBytes: MAX_IMAGE_BYTES, hint: 'Usa una imagen PNG, JPG o WebP.' }, actor);

/** GIF para la animación del sitio. Se guarda como foto: se libera igual al dejar de usarse. */
const uploadAnimation = (file, actor) =>
  store(file, { usage: 'imagen', allowed: [GIF_MIME_TYPE], maxBytes: MAX_IMAGE_BYTES, detect: detectGif, hint: 'Usa un archivo GIF.' }, actor);

const uploadAttachment = async (file, { entity, entityId }, actor) => {
  if (!canEditEntity(actor, entity, entityId)) throw AppError.forbidden();
  if (!(await repository.entityExists(entity, entityId, actor.companyId))) throw AppError.notFound('El registro no existe.');
  return store(file, { usage: 'adjunto', allowed: ATTACHMENT_MIME_TYPES, maxBytes: Infinity, hint: 'Usa un PDF, Word, Excel o PowerPoint.', entity, entityId }, actor);
};

/** Público: adjuntos de una noticia, evento o semillero. */
const listAttachments = async ({ entity, entityId }, companyId) =>
  (await repository.listAttachments(entity, entityId, companyId)).map(toMediaFileDto);

const removeAttachment = async (publicId, actor) => {
  const file = await repository.findByPublicId(publicId);
  if (!file || file.usage !== 'adjunto' || file.companyId !== actor.companyId) throw NOT_FOUND();
  if (!canEditEntity(actor, file.entity, file.entityId)) throw AppError.forbidden();
  await sequelize.transaction(async (transaction) => {
    await repository.destroyMany([file.id], { transaction });
    await audit.log({ actor, action: 'files.delete', entity: 'files', entityId: file.id, metadata: { name: file.name }, transaction });
  });
  await storage.remove(file.externalId).catch((error) => logger.warn('No se pudo borrar el binario del adjunto', { error: error.message }));
};

/** Público: binario de una foto o adjunto. */
const open = async (publicId) => {
  const file = await repository.findByPublicId(publicId);
  if (!file) throw NOT_FOUND();
  const stream = await storage.download(file.externalId).catch(() => {
    throw NOT_FOUND();
  });
  return { file, stream };
};

/** Borra binarios cuando la transacción se confirma (nunca antes: si se revierte, el archivo sigue en uso). */
const removeBinariesAfterCommit = (files, transaction) => {
  if (!files.length) return;
  transaction.afterCommit(() =>
    Promise.all(files.map((f) => storage.remove(f.externalId))).catch((error) =>
      logger.warn('No se pudieron borrar binarios huérfanos', { error: error.message })
    )
  );
};

/**
 * Libera fotos subidas que dejaron de usarse (reemplazadas o de un registro borrado).
 * Ignora URLs externas y no toca nada si la foto sigue referenciada en `keep` o en
 * cualquier otro registro (p. ej. dos noticias con la misma portada). Se llama
 * después de guardar o borrar el registro, dentro de la misma transacción.
 */
const releaseImages = async (urls, keep, transaction) => {
  const keepSet = new Set(keep.filter(Boolean));
  const candidates = [...new Set(urls.filter((u) => u && !keepSet.has(u) && FILE_URL.test(u)))];
  if (!candidates.length) return;
  const inUse = await repository.referencedUrls(candidates, { transaction });
  const publicIds = candidates.filter((u) => !inUse.has(u)).map((u) => FILE_URL.exec(u)[1]);
  if (!publicIds.length) return;
  const files = await repository.findImages(publicIds, { transaction });
  await repository.destroyMany(files.map((f) => f.id), { transaction });
  removeBinariesAfterCommit(files, transaction);
};

/** Al borrar una noticia, evento o semillero se van con él sus adjuntos. */
const removeAttachmentsOf = async (entity, entityId, transaction) => {
  const files = await repository.findAttachments(entity, entityId, { transaction });
  await repository.destroyMany(files.map((f) => f.id), { transaction });
  removeBinariesAfterCommit(files, transaction);
};

module.exports = {
  uploadImage,
  uploadAnimation,
  uploadAttachment,
  listAttachments,
  removeAttachment,
  open,
  releaseImages,
  removeAttachmentsOf,
  MAX_ATTACHMENTS,
};
