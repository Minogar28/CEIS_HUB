/** Mismo contrato que BACKEND/src/Mappers/mediaFile.js */
export type MediaEntity = 'news' | 'events' | 'seedbeds';

export interface MediaFile {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  kind: 'image' | 'attachment';
  /** Ruta pública relativa al servidor: `/api/files/:id`. */
  url: string;
  createdAt: string;
}

/** Deben coincidir con IMAGE_MIME_TYPES / ATTACHMENT_MIME_TYPES de BACKEND/src/Shared/files.js */
export const IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const IMAGE_ACCEPT = '.png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp';
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const ATTACHMENT_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
];
export const ATTACHMENT_ACCEPT = '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx';
export const MAX_ATTACHMENTS = 10;
