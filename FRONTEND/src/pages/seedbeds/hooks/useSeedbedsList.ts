import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import {
  deleteSeedbed,
  listSeedbeds,
  type ListSeedbedsParams,
} from '@/services/seedbed.service';
import { ApiError } from '@/helpers/apiError';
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

  const [pendingDelete, setPendingDelete] = useState<Seedbed | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const remove = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await deleteSeedbed(pendingDelete.id);
      toast.success(`Semillero "${pendingDelete.name}" eliminado`);
      setPendingDelete(null);
      list.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo eliminar el semillero');
    } finally {
      setIsDeleting(false);
    }
  };

  const goToEdit = (seedbed: Seedbed) =>
    navigate(buildPath(ROUTES.adminSeedbedEdit, { id: seedbed.id }));

  return { list, pendingDelete, setPendingDelete, isDeleting, remove, goToEdit };
}
