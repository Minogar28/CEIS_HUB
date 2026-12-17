import { request } from './http';

export interface ApiHealth {
  status: 'ok';
  /** Dónde guarda el backend los documentos: disco local o Google Drive. */
  storage: 'local' | 'drive';
}

/** GET /api/health — público. */
export function getApiHealth(): Promise<ApiHealth> {
  return request<ApiHealth>({ method: 'GET', url: '/health' });
}
