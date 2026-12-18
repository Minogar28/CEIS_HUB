import { API_URL } from '@/config/api';
import { z } from 'zod';

const API_FILE = /^\/api\/files\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * Las fotos subidas se guardan como `/api/files/:id`. Si la API vive en otro
 * origen (VITE_API_URL absoluta) se reescribe contra ese origen.
 */
export function mediaUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (url.startsWith('/api/') && API_URL !== '/api') return `${API_URL.replace(/\/$/, '')}${url.slice(4)}`;
  return url;
}

export const downloadUrl = (url: string): string => `${mediaUrl(url)}?download=1`;

/** Iniciales para el respaldo del avatar: "Ana María Pérez" → "AP". */
export function initials(name?: string | null): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return `${first}${last}`.toUpperCase();
}

export function attachmentLabel(mimeType: string): string {
  if (mimeType === 'application/pdf') return 'PDF';
  if (mimeType.includes('word')) return 'Word';
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return 'Excel';
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'PowerPoint';
  return 'Archivo';
}

/** Mismo criterio que optionalImage en BACKEND/src/Validators/common.js */
export const optionalImageSchema = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === '' || /^https?:\/\/\S+$/i.test(v) || API_FILE.test(v), 'Imagen inválida');
