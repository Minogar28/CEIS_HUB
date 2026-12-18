const iso = (d) => (d ? new Date(d).toISOString() : undefined);

/** Ruta pública del binario, relativa al servidor. Usa el identificador aleatorio, nunca el id interno. */
const fileUrl = (publicId) => `/api/files/${publicId}`;

/** MediaFile (modelo) → MediaFile (FRONTEND/src/types/media.types.ts). */
const toMediaFileDto = (f) => ({
  id: f.publicId,
  name: f.name,
  mimeType: f.mimeType,
  size: Number(f.size),
  kind: f.usage === 'imagen' ? 'image' : 'attachment',
  url: fileUrl(f.publicId),
  createdAt: iso(f.createdAt),
});

module.exports = { toMediaFileDto, fileUrl };
