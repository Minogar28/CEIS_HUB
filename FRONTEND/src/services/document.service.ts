import type {
  CreateFolderPayload,
  DriveItem,
  FolderListing,
  UpdateDriveItemPayload,
  UploadPayload,
} from '@/types/documents.types';
import api, { request } from './http';
import { withMock } from './mockGate';
import { toApiError } from '@/helpers/apiError';
import { documentsMock } from '@/mocks/handlers/documents';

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
  return withMock(
    () =>
      request<FolderListing>({
        method: 'GET',
        url: '/documents',
        params: parentId ? { parentId } : undefined,
      }),
    () => documentsMock.listFolder(parentId)
  );
}

/** GET /api/documents/search?q= — recorre todo el árbol, no solo la carpeta actual. */
export function searchDocuments(query: string): Promise<DriveItem[]> {
  return withMock(
    () => request<DriveItem[]>({ method: 'GET', url: '/documents/search', params: { q: query } }),
    () => documentsMock.search(query)
  );
}

/** GET /api/documents/:id */
export function getDocument(id: string): Promise<DriveItem> {
  return withMock(
    () => request<DriveItem>({ method: 'GET', url: `/documents/${id}` }),
    () => documentsMock.get(id)
  );
}

/** POST /api/documents/folders — requiere documents.upload */
export function createFolder(payload: CreateFolderPayload): Promise<DriveItem> {
  return withMock(
    () => request<DriveItem>({ method: 'POST', url: '/documents/folders', data: payload }),
    () => documentsMock.createFolder(payload)
  );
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
  return withMock(
    async () => {
      const form = new FormData();
      form.append('file', payload.file);
      if (payload.parentId) form.append('parentId', payload.parentId);
      if (payload.category) form.append('category', payload.category);
      if (payload.description) form.append('description', payload.description);

      try {
        const response = await api.post<DriveItem>('/documents/upload', form, {
          headers: { 'Content-Type': 'multipart/form-data' },
          // Las subidas grandes necesitan más margen que el timeout por defecto
          timeout: 120000,
          onUploadProgress: (event) => {
            if (!onProgress) return;
            const total = event.total ?? payload.file.size;
            if (total) onProgress(Math.round((event.loaded * 100) / total));
          },
        });
        return response.data;
      } catch (error) {
        throw toApiError(error);
      }
    },
    () => documentsMock.upload(payload, onProgress)
  );
}

/** PATCH /api/documents/:id — renombrar, recategorizar o mover. Requiere documents.update */
export function updateDocument(id: string, payload: UpdateDriveItemPayload): Promise<DriveItem> {
  return withMock(
    () => request<DriveItem>({ method: 'PATCH', url: `/documents/${id}`, data: payload }),
    () => documentsMock.update(id, payload)
  );
}

/** DELETE /api/documents/:id — requiere documents.delete. Las carpetas se borran en cascada. */
export function deleteDocument(id: string): Promise<void> {
  return withMock(
    () => request<void>({ method: 'DELETE', url: `/documents/${id}` }),
    () => documentsMock.remove(id)
  );
}

/**
 * GET /api/documents/:id/download — responde con el binario; el backend hace de
 * proxy autenticado hacia Drive y valida documents.read.
 *
 * Se descarga como blob en vez de apuntar un <a href> al endpoint porque un enlace
 * directo no lleva la cabecera Authorization. Para previsualizar se usa el
 * `previewUrl` del item, que el backend firma con vencimiento corto.
 */
export async function downloadDocument(item: DriveItem): Promise<void> {
  const blob = await withMock(
    async () => {
      try {
        const response = await api.get<Blob>(`/documents/${item.id}/download`, {
          responseType: 'blob',
          timeout: 120000,
        });
        return response.data;
      } catch (error) {
        throw toApiError(error);
      }
    },
    async () => {
      // Sin backend no hay binario real: se entrega un marcador de posición
      return new Blob(
        [`Archivo simulado: ${item.name}\n\nLa descarga real llegará con el backend.`],
        { type: 'text/plain' }
      );
    }
  );

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = item.name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
