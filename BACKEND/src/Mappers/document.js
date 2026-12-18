const { PREVIEWABLE, signedPreviewPath } = require('../Shared/files');

const iso = (value) => (value ? new Date(value).toISOString() : undefined);

/** Document (modelo) → DriveItem (FRONTEND/src/types/documents.types.ts). */
const toDriveItemDto = (doc) => {
  const isFile = doc.kind === 'file';
  const previewable = isFile && PREVIEWABLE.includes(doc.mimeType);
  const previewUrl = previewable ? signedPreviewPath(doc.id) : undefined;
  return {
    id: String(doc.id),
    name: doc.name,
    kind: doc.kind,
    mimeType: isFile ? doc.mimeType : undefined,
    size: isFile && doc.size !== null ? Number(doc.size) : undefined,
    category: doc.category || undefined,
    description: doc.description || undefined,
    isPublic: isFile ? doc.isPublic : undefined,
    parentId: doc.parentId ? String(doc.parentId) : null,
    thumbnailUrl: previewable && doc.mimeType.startsWith('image/') ? previewUrl : undefined,
    previewUrl,
    owner: doc.owner
      ? { id: String(doc.owner.id), name: `${doc.owner.firstName} ${doc.owner.lastName}`.trim() || doc.owner.username }
      : undefined,
    createdAt: iso(doc.createdAt),
    updatedAt: iso(doc.updatedAt || doc.createdAt),
  };
};

/** Documento publicado en el sitio: sin autor, carpeta ni datos internos. */
const toPublicDocumentDto = (doc) => ({
  id: String(doc.id),
  name: doc.name,
  mimeType: doc.mimeType,
  size: Number(doc.size),
  category: doc.category || 'General',
  description: doc.description || '',
  updatedAt: iso(doc.updatedAt || doc.createdAt),
  url: `/api/documents/public/${doc.id}`,
});

module.exports = { toDriveItemDto, toPublicDocumentDto };
