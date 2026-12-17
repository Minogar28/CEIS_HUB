import { useAsyncResource } from '@/hooks/useAsyncResource';
import { getDashboardStats } from '@/services/dashboard.service';
import { STAT_CARDS } from '../helpers/dashboard';

/** Contadores del panel en una sola petición; se muestran solo los que devuelve el backend. */
export function useDashboard() {
  const { data, isLoading } = useAsyncResource(getDashboardStats, []);
  const counts: Record<string, number | undefined> = { ...data };
  const visibleCards = data ? STAT_CARDS.filter((card) => data[card.key] !== undefined) : [];

  return { visibleCards, counts, isLoading };
}
