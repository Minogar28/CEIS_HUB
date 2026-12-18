import { request } from './http';
import type {
  GoogleFile,
  GoogleFileKind,
  GoogleFolders,
  GoogleIntegrationPayload,
  GoogleIntegrationStatus,
} from '@/types/google.types';

const BASE = '/integrations/google';

/** GET /api/integrations/google — settings.update. Nunca trae secretos. */
export function getGoogleStatus(): Promise<GoogleIntegrationStatus> {
  return request<GoogleIntegrationStatus>({ url: BASE });
}

/** PUT /api/integrations/google — cliente OAuth y carpetas. */
export function updateGoogleIntegration(payload: GoogleIntegrationPayload): Promise<GoogleIntegrationStatus> {
  return request<GoogleIntegrationStatus>({ method: 'PUT', url: BASE, data: payload });
}

/** POST /api/integrations/google/connect — URL de consentimiento de Google. */
export function startGoogleConnection(): Promise<{ url: string }> {
  return request<{ url: string }>({ method: 'POST', url: `${BASE}/connect` });
}

/** POST /api/integrations/google/sync — relee las carpetas de Drive. */
export function syncGoogle(): Promise<GoogleIntegrationStatus> {
  return request<GoogleIntegrationStatus>({ method: 'POST', url: `${BASE}/sync` });
}

/** DELETE /api/integrations/google — revoca el acceso. */
export function disconnectGoogle(): Promise<GoogleIntegrationStatus> {
  return request<GoogleIntegrationStatus>({ method: 'DELETE', url: BASE });
}

/** GET /api/integrations/google/folders — documents.upload o forms.publish. */
export function getGoogleFolders(): Promise<GoogleFolders> {
  return request<GoogleFolders>({ url: `${BASE}/folders` });
}

/** GET /api/integrations/google/files?folderId= — documents.read. */
export function listGoogleFiles(folderId: string): Promise<GoogleFile[]> {
  return request<GoogleFile[]>({ url: `${BASE}/files`, params: { folderId } });
}

/** POST /api/integrations/google/documents — documents.upload. */
export function createGoogleFile(payload: {
  title: string;
  kind: GoogleFileKind;
  folderId?: string;
  content?: string;
}): Promise<GoogleFile> {
  return request<GoogleFile>({ method: 'POST', url: `${BASE}/documents`, data: payload });
}
