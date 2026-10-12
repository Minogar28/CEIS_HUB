import { usePaginatedList } from '@/hooks/usePaginatedList';
import { listSeedbeds, type ListSeedbedsParams } from '@/services/seedbed.service';
import type { Seedbed } from '@/types/seedbeds.types';

/** Listado paginado + filtros de la vitrina pública de semilleros. */
export function useSeedbeds() {
  const list = usePaginatedList<Seedbed, ListSeedbedsParams>(listSeedbeds, {
    limit: 9,
    sortBy: 'name',
    sortDir: 'asc',
    researchLine: 'all',
  });

  return { list, activeLine: list.params.researchLine ?? 'all' };
}
