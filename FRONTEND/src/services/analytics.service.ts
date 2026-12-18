import type { AnalyticsSummary, VisitModule } from '@/types/analytics.types';
import { request } from './http';

/** POST /api/analytics/views — público; solo suma a los totales del día. */
export function recordView(module: VisitModule, session: string): Promise<void> {
  return request<void>({ method: 'POST', url: '/analytics/views', data: { module, session } });
}

/** GET /api/analytics/summary — requiere analytics.read */
export function getAnalyticsSummary(params: { from: string; to: string }): Promise<AnalyticsSummary> {
  return request<AnalyticsSummary>({ url: '/analytics/summary', params });
}
