const config = require('../../Config');
const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const catalogs = require('../Catalog');
const logger = require('../../Shared/logger');
const { detectMimeType, sanitizeFileName, verifyPreviewSignature, PREVIEWABLE } = require('../../Shared/files');
const storage = require('../../Integrations/storage');
const repository = require('../../Repositories/Document');
const { toDriveItemDto, toPublicDocumentDto } = require('../../Mappers/document');

const ROOT_NAME = 'Documentos del CEIS';

const getOrFail = async (id, actor, options) => {
  const doc = await repository.findById(id, actor.companyId, options);
  if (!doc) throw AppError.notFound('El documento no existe.');
  return doc;
};

/**
 * Resuelve el parentId recibido: null = raíz configurada en el servidor. Si no es
 * null debe ser una CARPETA de la misma empresa: así nunca se escribe fuera del
 * árbol del consejo, aunque el cliente envíe un id arbitrario.
 */
const resolveParent = async (parentId, actor, options) => {
  if (!parentId) return null;
  const parent = await repository.findById(parentId, actor.companyId, options);
  if (!parent || parent.kind !== 'folder') {
    throw AppError.badRequest('La carpeta de destino no existe.', 'PARENT_NOT_FOUND', { parentId: 'Carpeta no válida.' });
  }
  return parent;
};

const assertFolderNameFree = async (name, parentId, actor, excludeId, transaction) => {
  const existing = await repository.findFolderByName(name, parentId, actor.companyId, { transaction });
  if (existing && existing.id !== excludeId) {
    throw AppError.conflict('Ya existe una carpeta con ese nombre aquí.', 'FOLDER_EXISTS', { name: 'Ya existe una carpeta con ese nombre.' });
  }
};

const listFolder = async (parentId, actor) => {
  const parent = await resolveParent(parentId, actor);
  const breadcrumbs = [{ id: null, name: ROOT_NAME }];
  if (parent) {
    const ancestors = await repository.findAncestors(parent.id);
    breadcrumbs.push(...ancestors.map((a) => ({ id: String(a.id), name: a.name })));
  }
  const items = await repository.listChildren(parent ? parent.id : null, actor.companyId);
  return { breadcrumbs, items: items.map(toDriveItemDto) };
};

const search = async (query, actor) => {
  const term = String(query || '').trim();
  if (term.length < 2) return [];
  return (await repository.search(term, actor.companyId)).map(toDriveItemDto);
};

const get = async (id, actor) => toDriveItemDto(await getOrFail(id, actor));

const createFolder = async ({ name, parentId }, actor) => {
  const cleanName = sanitizeFileName(name);
  const parent = await resolveParent(parentId, actor);
  await assertFolderNameFree(cleanName, parent && parent.id, actor);

  const externalId = await storage.createFolder({ name: cleanName, parentExternalId: parent && parent.externalId });
  const doc = await sequelize.transaction(async (transaction) => {
    const created = await repository.create(
      {
        externalId,
        name: cleanName,
        kind: 'folder',
        parentId: parent ? parent.id : null,
        uploadedBy: actor.id,
        companyId: actor.companyId,
        createdBy: actor.id,
      },
      { transaction }
    );
    await audit.log({ actor, action: 'documents.create_folder', entity: 'documents', entityId: created.id, transaction });
    return created;
  });
  return get(doc.id, actor);
};

const upload = async (file, { parentId, category, description }, actor) => {
  if (category) category = await catalogs.assertValue('document_categories', category, actor.companyId, 'category');
  if (!file) throw AppError.badRequest('Debes adjuntar un archivo.', 'FILE_REQUIRED', { file: 'Selecciona un archivo.' });

  const mimeType = detectMimeType(file.buffer, file.mimetype);
  if (!mimeType) {
    throw AppError.badRequest('El tipo de archivo no está permitido.', 'MIME_NOT_ALLOWED', { file: 'Tipo de archivo no permitido.' });
  }

  const name = sanitizeFileName(Buffer.from(file.originalname, 'latin1').toString('utf8'));
  const parent = await resolveParent(parentId, actor);
  const externalId = await storage.upload({ buffer: file.buffer, name, mimeType, parentExternalId: parent && parent.externalId });

  try {
    const doc = await sequelize.transaction(async (transaction) => {
      const created = await repository.create(
        {
          externalId,
          name,
          kind: 'file',
          mimeType,
          size: file.size,
          category: category || null,
          description: description || null,
          parentId: parent ? parent.id : null,
          uploadedBy: actor.id,
          companyId: actor.companyId,
          createdBy: actor.id,
        },
        { transaction }
      );
      await audit.log({ actor, action: 'documents.upload', entity: 'documents', entityId: created.id, metadata: { name, size: file.size }, transaction });
      return created;
    });
    return get(doc.id, actor);
  } catch (error) {
    // Compensación: si falla la BD no se deja el binario huérfano
    await storage.remove(externalId).catch(() => {});
    throw error;
  }
};

const update = async (id, payload, actor) => {
  const doc = await getOrFail(id, actor);
  const changes = { updatedBy: actor.id };
  let move = null;

  if (payload.parentId !== undefined && String(payload.parentId || '') !== String(doc.parentId || '')) {
    const target = await resolveParent(payload.parentId, actor);
    if (target) {
      const ancestors = await repository.findAncestors(target.id);
      if (ancestors.some((a) => a.id === doc.id)) {
        throw AppError.badRequest('No puedes mover una carpeta dentro de sí misma.', 'INVALID_MOVE');
      }
    }
    const previous = doc.parentId ? await repository.findById(doc.parentId, actor.companyId) : null;
    changes.parentId = target ? target.id : null;
    move = { from: previous && previous.externalId, to: target && target.externalId };
  }
  if (payload.name !== undefined) changes.name = sanitizeFileName(payload.name);
  if (payload.category !== undefined) {
    changes.category = payload.category ? await catalogs.assertValue('document_categories', payload.category, actor.companyId, 'category') : null;
  }
  if (payload.description !== undefined) changes.description = payload.description || null;

  if (payload.isPublic !== undefined) {
    if (doc.kind !== 'file') throw AppError.badRequest('Solo se pueden publicar archivos, no carpetas.', 'NOT_A_FILE');
    changes.isPublic = payload.isPublic;
  }

  if (doc.kind === 'folder' && (changes.name || changes.parentId !== undefined)) {
    await assertFolderNameFree(changes.name || doc.name, changes.parentId !== undefined ? changes.parentId : doc.parentId, actor, doc.id);
  }

  if (changes.name && changes.name !== doc.name) await storage.rename(doc.externalId, changes.name);
  if (move) await storage.move(doc.externalId, move);

  await sequelize.transaction(async (transaction) => {
    await repository.update(doc, changes, { transaction });
    await audit.log({ actor, action: 'documents.update', entity: 'documents', entityId: doc.id, metadata: { fields: Object.keys(payload) }, transaction });
  });
  return get(doc.id, actor);
};

/** Si es carpeta, borra en cascada su contenido (BD primero, binarios después). */
const remove = async (id, actor) => {
  const doc = await getOrFail(id, actor);
  const subtree = await repository.findSubtree(doc.id);

  await sequelize.transaction(async (transaction) => {
    await repository.destroy(doc, { transaction });
    await audit.log({ actor, action: 'documents.delete', entity: 'documents', entityId: doc.id, metadata: { name: doc.name, items: subtree.length }, transaction });
  });

  // En Drive basta con borrar la raíz del subárbol; en local se borra cada archivo
  const targets = storage.name === 'drive' ? [doc] : subtree.filter((n) => n.kind === 'file');
  for (const node of targets) {
    await storage.remove(node.externalId).catch((error) => logger.error(`No se pudo borrar ${node.externalId}: ${error.message}`));
  }
};

const openStream = async (doc) => {
  if (doc.kind !== 'file') throw AppError.badRequest('Las carpetas no se pueden descargar.', 'NOT_A_FILE');
  try {
    return await storage.download(doc.externalId);
  } catch (error) {
    logger.error(`Descarga fallida ${doc.externalId}: ${error.message}`);
    throw AppError.notFound('El archivo ya no está disponible en el almacenamiento.', 'FILE_MISSING');
  }
};

const download = async (id, actor) => {
  const doc = await getOrFail(id, actor);
  return { doc, stream: await openStream(doc) };
};

/** Previsualización con URL firmada (sin sesión): valida firma y vencimiento. */
const preview = async (id, { exp, sig }) => {
  if (!verifyPreviewSignature(id, exp, sig)) throw AppError.forbidden('El enlace de previsualización venció.', 'INVALID_SIGNATURE');
  // La firma ya prueba que el backend emitió este enlace para ESTE id
  const doc = await repository.findByIdUnscoped(id);
  if (!doc || !PREVIEWABLE.includes(doc.mimeType)) throw AppError.notFound('El documento no existe.');
  return { doc, stream: await openStream(doc) };
};

const listPublic = async () => (await repository.listPublic(config.companyId)).map(toPublicDocumentDto);

const downloadPublic = async (id) => {
  const doc = await repository.findById(id, config.companyId);
  // Un documento privado responde igual que uno inexistente
  if (!doc || !doc.isPublic) throw AppError.notFound('El documento no existe.');
  return { doc, stream: await openStream(doc) };
};

module.exports = { listPublic, downloadPublic, listFolder, search, get, createFolder, upload, update, remove, download, preview };
