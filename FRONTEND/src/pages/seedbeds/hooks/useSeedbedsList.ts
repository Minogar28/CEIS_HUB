import { useNavigate } from 'react-router-dom';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { useCrudResource } from '@/hooks/useCrudResource';
import {
  deleteSeedbed,
  listSeedbeds,
  type ListSeedbedsParams,
} from '@/services/seedbed.service';
import { buildPath, ROUTES } from '@/routes/routes';
import type { Seedbed } from '@/types/seedbeds.types';

/** Listado paginado + eliminación del panel admin de semilleros. */
export function useSeedbedsList() {
  const navigate = useNavigate();
  const list = usePaginatedList<Seedbed, ListSeedbedsParams>(listSeedbeds, {
    sortBy: 'name',
    sortDir: 'asc',
    status: 'all',
    researchLine: 'all',
  });

  const { pendingDelete, setPendingDelete, isDeleting, remove } = useCrudResource<Seedbed>({
    destroy: (seedbed) => deleteSeedbed(seedbed.id),
    onDeleted: list.refresh,
    deletedMessage: (seedbed) => `Semillero "${seedbed.name}" eliminado`,
    deleteErrorMessage: 'No se pudo eliminar el semillero',
  });

  const goToEdit = (seedbed: Seedbed) =>
    navigate(buildPath(ROUTES.adminSeedbedEdit, { id: seedbed.id }));

  return { list, pendingDelete, setPendingDelete, isDeleting, remove, goToEdit };
}
