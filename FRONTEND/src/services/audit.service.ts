import type { ListParams, Paginated } from '@/types/api.types';
import type { AuditEntry } from '@/types/audit.types';
import { request } from './http';

export type ListAuditParams = ListParams & {
  entity?: string;
  /** AAAA-MM-DD, ambos incluidos. */
  from?: string;
  to?: string;
};

/** GET /api/audit — requiere audit.read */
export function listAudit({ from, to, ...params }: ListAuditParams = {}): Promise<Paginated<AuditEntry>> {
  return request<Paginated<AuditEntry>>({ url: '/audit', params: { ...params, from: from || undefined, to: to || undefined } });
}

/** GET /api/audit/entities — tipos de registro presentes, para el filtro. */
export function listAuditEntities(): Promise<string[]> {
  return request<string[]>({ url: '/audit/entities' });
}
