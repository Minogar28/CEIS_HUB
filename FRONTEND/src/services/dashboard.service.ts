import type { DashboardStats } from '@/types/dashboard.types';
import { request } from './http';

/** GET /api/dashboard/stats — solo trae los contadores que el usuario puede ver. */
export function getDashboardStats(): Promise<DashboardStats> {
  return request<DashboardStats>({ method: 'GET', url: '/dashboard/stats' });
}
