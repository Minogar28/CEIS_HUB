import type {
  CreateFolderPayload,
  DriveBreadcrumb,
  DriveItem,
  FolderListing,
  UpdateDriveItemPayload,
  UploadPayload,
} from '@/types/documents.types';
import { ApiError } from '@/helpers/apiError';
import { collection, delay, mockId } from '../db';
import { seedDriveItems } from '../seed';

const items = collection<DriveItem>('drive_items', seedDriveItems);

/** Reconstruye la ruta desde la raíz hasta la carpeta indicada. */
function buildBreadcrumbs(folderId: string | null): DriveBreadcrumb[] {
  const trail: DriveBreadcrumb[] = [{ id: null, name: 'Documentos del CEIS' }];
  const chain: DriveItem[] = [];

  let current = folderId ? items.find(folderId) : undefined;
  // Corta ante ciclos o padres huérfanos
  const seen = new Set<string>();
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    chain.unshift(current);
    current = current.parentId ? items.find(current.parentId) : undefined;
  }

  return [...trail, ...chain.map((c) => ({ id: c.id, name: c.name }))];
}

/** Carpetas primero, luego archivos, cada grupo alfabético. */
function sortItems(list: DriveItem[]): DriveItem[] {
  return [...list].sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'folder' ? -1 : 1;
    return a.name.localeCompare(b.name, 'es', { sensitivity: 'base' });
  });
}

export const documentsMock = {
  async listFolder(parentId: string | null = null): Promise<FolderListing> {
    await delay();
    return {
      breadcrumbs: buildBreadcrumbs(parentId),
      items: sortItems(items.all().filter((item) => item.parentId === parentId)),
    };
  },

  /** Búsqueda global: recorre todo el árbol, no solo la carpeta actual. */
  async search(query: string): Promise<DriveItem[]> {
    await delay();
    const needle = query.toLowerCase().trim();
    if (!needle) return [];
    return sortItems(
      items
        .all()
        .filter(
          (item) =>
            item.name.toLowerCase().includes(needle) ||
            item.description?.toLowerCase().includes(needle) ||
            item.category?.toLowerCase().includes(needle)
        )
    );
  },

  async get(id: string): Promise<DriveItem> {
    await delay(180);
    return items.findOrFail(id);
  },

  async createFolder(payload: CreateFolderPayload): Promise<DriveItem> {
    await delay();
    const name = payload.name.trim();

    if (!name) {
      throw new ApiError('El nombre de la carpeta es obligatorio.', 422, 'INVALID_NAME', {
        name: 'El nombre de la carpeta es obligatorio.',
      });
    }

    const duplicated = items
      .all()
      .some(
        (item) =>
          item.parentId === payload.parentId &&
          item.kind === 'folder' &&
          item.name.toLowerCase() === name.toLowerCase()
      );
    if (duplicated) {
      throw new ApiError('Ya existe una carpeta con ese nombre aquí.', 409, 'FOLDER_EXISTS', {
        name: 'Ya existe una carpeta con ese nombre aquí.',
      });
    }

    const timestamp = new Date().toISOString();
    return items.insert({
      id: mockId('fld'),
      name,
      kind: 'folder',
      parentId: payload.parentId,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  },

  /** Simula la subida reportando progreso, igual que hará el upload de services/http. */
  async upload(payload: UploadPayload, onProgress?: (percent: number) => void): Promise<DriveItem> {
    for (let percent = 0; percent <= 100; percent += 20) {
      onProgress?.(percent);
      await delay(140);
    }

    const timestamp = new Date().toISOString();
    return items.insert({
      id: mockId('doc'),
      name: payload.file.name,
      kind: 'file',
      mimeType: payload.file.type || 'application/octet-stream',
      size: payload.file.size,
      category: payload.category,
      description: payload.description,
      parentId: payload.parentId,
      // URL local: solo vive mientras la pestaña esté abierta. El backend devolverá
      // una URL firmada servida como proxy de Drive.
      previewUrl: URL.createObjectURL(payload.file),
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  },

  async update(id: string, payload: UpdateDriveItemPayload): Promise<DriveItem> {
    await delay();
    items.findOrFail(id);
    return items.update(id, { ...payload, updatedAt: new Date().toISOString() });
  },

  async remove(id: string): Promise<void> {
    await delay();
    const item = items.findOrFail(id);

    if (item.kind === 'folder') {
      // Borrado en cascada: la carpeta y todo su contenido descendiente
      const toDelete = new Set<string>([id]);
      let grew = true;
      while (grew) {
        grew = false;
        for (const candidate of items.all()) {
          if (candidate.parentId && toDelete.has(candidate.parentId) && !toDelete.has(candidate.id)) {
            toDelete.add(candidate.id);
            grew = true;
          }
        }
      }
      items.replaceAll(items.all().filter((i) => !toDelete.has(i.id)));
      return;
    }

    items.remove(id);
  },
};
