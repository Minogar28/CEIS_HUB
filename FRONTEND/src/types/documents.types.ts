/**
 * Gestión documental.
 *
 * El frontend NO habla con la API de Google. El backend usa una cuenta de servicio
 * con acceso a la carpeta/Shared Drive del consejo y expone estos recursos.
 * La carpeta raíz se resuelve en el servidor: el cliente nunca la envía.
 */

export type DriveItemKind = 'file' | 'folder';

/** Categoría documental del consejo (mapea a subcarpetas en Drive). */
/** Nombre de una entrada del catálogo `document_categories`. */
export type DocumentCategory = string;

export interface DriveItem {
  id: string;
  name: string;
  kind: DriveItemKind;
  /** MIME real de Google Drive; ausente en carpetas. */
  mimeType?: string;
  /** Tamaño en bytes; ausente en carpetas. */
  size?: number;
  category?: DocumentCategory;
  description?: string;
  /** Publicado en "Sobre el CEIS"; solo en archivos. */
  isPublic?: boolean;
  /** Carpeta contenedora; null en la raíz. */
  parentId: string | null;
  /** URL de miniatura servida por el backend (proxy de Drive). */
  thumbnailUrl?: string;
  /** URL de visualización embebible; el backend la firma con vencimiento. */
  previewUrl?: string;
  owner?: {
    id: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

/** Migaja de pan de la ruta actual; la devuelve el backend al listar. */
export interface DriveBreadcrumb {
  id: string | null;
  name: string;
}

export interface FolderListing {
  breadcrumbs: DriveBreadcrumb[];
  items: DriveItem[];
}

/** Estado de una subida en curso, gestionado en el cliente. */
export interface UploadTask {
  /** Id local, no el de Drive. */
  id: string;
  fileName: string;
  size: number;
  progress: number;
  status: 'pending' | 'uploading' | 'done' | 'error';
  error?: string;
}

export interface UploadPayload {
  file: File;
  parentId: string | null;
  category?: DocumentCategory;
  description?: string;
}

export interface CreateFolderPayload {
  name: string;
  parentId: string | null;
}

export interface UpdateDriveItemPayload {
  name?: string;
  category?: DocumentCategory;
  description?: string;
  parentId?: string | null;
  isPublic?: boolean;
}

/** Documento publicado en el sitio (GET /documents/public). */
export interface PublicDocument {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  category: DocumentCategory;
  description: string;
  updatedAt: string;
  /** Descarga directa, sin sesión. */
  url: string;
}


/** Restricciones que el backend DEBE validar también en servidor. */
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB

export const ACCEPTED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/png',
  'image/jpeg',
  'image/webp',
  'text/plain',
  'text/csv',
  'application/zip',
];

export const ACCEPT_ATTRIBUTE = '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.png,.jpg,.jpeg,.webp,.txt,.csv,.zip';
