import { useMemo } from 'react';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { getDashboardStats } from '@/services/dashboard.service';
import { summarizeDashboard } from '../helpers/dashboard';

/** Contadores del panel en una sola petición, ya separados en pendientes y resumen. */
export function useDashboard() {
  const { data, isLoading, error, reload } = useAsyncResource(getDashboardStats, []);
  const summary = useMemo(() => summarizeDashboard(data ?? {}), [data]);

  return { summary, isLoading, error, reload };
}
