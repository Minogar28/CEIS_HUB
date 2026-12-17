const iso = (d) => (d ? new Date(d).toISOString() : undefined);

/** Ruta pública del binario, relativa al servidor (`/api/files/:id`). */
const fileUrl = (id) => `/api/files/${id}`;

/** MediaFile (modelo) → MediaFile (FRONTEND/src/types/media.types.ts). */
const toMediaFileDto = (f) => ({
  id: String(f.id),
  name: f.name,
  mimeType: f.mimeType,
  size: Number(f.size),
  kind: f.usage === 'imagen' ? 'image' : 'attachment',
  url: fileUrl(f.id),
  createdAt: iso(f.createdAt),
});

module.exports = { toMediaFileDto, fileUrl };
