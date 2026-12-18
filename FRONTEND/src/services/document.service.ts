import type {
  CreateFolderPayload,
  DriveItem,
  FolderListing,
  PublicDocument,
  UpdateDriveItemPayload,
  UploadPayload,
} from '@/types/documents.types';
import { request, requestBlob, saveBlob, upload } from './http';

/**
 * Gestión documental.
 *
 * El backend media TODA la comunicación con Google Drive usando una cuenta de
 * servicio con acceso a la carpeta compartida del consejo. El cliente nunca ve
 * credenciales de Google ni el id de la carpeta raíz: `parentId: null` significa
 * "la raíz configurada en el servidor".
 */

/** GET /api/documents?parentId= — parentId ausente o vacío = raíz. */
export function listFolder(parentId: string | null = null): Promise<FolderListing> {
  return request<FolderListing>({
        method: 'GET',
        url: '/documents',
        params: parentId ? { parentId } : undefined,
      });
}

/** GET /api/documents/search?q= — recorre todo el árbol, no solo la carpeta actual. */
export function searchDocuments(query: string): Promise<DriveItem[]> {
  return request<DriveItem[]>({ method: 'GET', url: '/documents/search', params: { q: query } });
}

/** GET /api/documents/public — sin sesión; los publicados en "Sobre el CEIS". */
export function listPublicDocuments(): Promise<PublicDocument[]> {
  return request<PublicDocument[]>({ url: '/documents/public' });
}

/** GET /api/documents/:id */
export function getDocument(id: string): Promise<DriveItem> {
  return request<DriveItem>({ method: 'GET', url: `/documents/${id}` });
}

/** POST /api/documents/folders — requiere documents.upload */
export function createFolder(payload: CreateFolderPayload): Promise<DriveItem> {
  return request<DriveItem>({ method: 'POST', url: '/documents/folders', data: payload });
}

/**
 * POST /api/documents/upload — multipart/form-data, requiere documents.upload.
 * Campos: file, parentId, category, description.
 * El servidor debe validar MIME y tamaño (ver MAX_UPLOAD_BYTES en document.types.ts).
 */
export async function uploadDocument(
  payload: UploadPayload,
  onProgress?: (percent: number) => void
): Promise<DriveItem> {
  const form = new FormData();
  form.append('file', payload.file);
  if (payload.parentId) form.append('parentId', payload.parentId);
  if (payload.category) form.append('category', payload.category);
  if (payload.description) form.append('description', payload.description);

  return upload<DriveItem>('/documents/upload', form, onProgress);
}

/** PATCH /api/documents/:id — renombrar, recategorizar, mover o publicar en el sitio. Requiere documents.update */
export function updateDocument(id: string, payload: UpdateDriveItemPayload): Promise<DriveItem> {
  return request<DriveItem>({ method: 'PATCH', url: `/documents/${id}`, data: payload });
}

/** DELETE /api/documents/:id — requiere documents.delete. Las carpetas se borran en cascada. */
export function deleteDocument(id: string): Promise<void> {
  return request<void>({ method: 'DELETE', url: `/documents/${id}` });
}

/**
 * GET /api/documents/:id/download — responde con el binario; el backend hace de
 * proxy autenticado hacia Drive y valida documents.read.
 *
 * Se descarga como blob, y no con un <a href>, para renovar la sesión si hace falta
 * y poder mostrar los errores. Para previsualizar se usa el
 * `previewUrl` del item, que el backend firma con vencimiento corto.
 */
export async function downloadDocument(item: DriveItem): Promise<void> {
  const blob = await requestBlob({
    method: 'GET',
    url: `/documents/${item.id}/download`,
    timeout: 120000,
  });

  saveBlob(blob, item.name);
}
