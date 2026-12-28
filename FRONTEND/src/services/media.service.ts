import { request, upload } from './http';
import type { MediaEntity, MediaFile } from '@/types/media.types';

/** POST /api/files/images — foto de perfil, logo o portada. Devuelve la URL a guardar en el registro. */
export function uploadImage(file: File, onProgress?: (percent: number) => void): Promise<MediaFile> {
  const form = new FormData();
  form.append('file', file);
  return upload<MediaFile>('/files/images', form, onProgress);
}

/** POST /api/files/animations — GIF para la animación del sitio. */
export function uploadAnimation(file: File, onProgress?: (percent: number) => void): Promise<MediaFile> {
  const form = new FormData();
  form.append('file', file);
  return upload<MediaFile>('/files/animations', form, onProgress);
}

/** GET /api/files?entity&entityId — público. */
export function listAttachments(entity: MediaEntity, entityId: string): Promise<MediaFile[]> {
  return request<MediaFile[]>({ url: '/files', params: { entity, entityId } });
}

/** POST /api/files/attachments — PDF, Word, Excel o PowerPoint. */
export function uploadAttachment(
  entity: MediaEntity,
  entityId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<MediaFile> {
  const form = new FormData();
  form.append('entity', entity);
  form.append('entityId', entityId);
  form.append('file', file);
  return upload<MediaFile>('/files/attachments', form, onProgress);
}

/** DELETE /api/files/:id */
export function deleteAttachment(id: string): Promise<void> {
  return request<void>({ method: 'DELETE', url: `/files/${id}` });
}

/**
 * Sube los adjuntos que se eligieron antes de que el registro existiera.
 * Devuelve cuántos fallaron para avisar sin perder lo que sí se guardó.
 */
export async function uploadPendingAttachments(
  entity: MediaEntity,
  entityId: string,
  files: File[]
): Promise<number> {
  const results = await Promise.allSettled(files.map((file) => uploadAttachment(entity, entityId, file)));
  return results.filter((r) => r.status === 'rejected').length;
}
