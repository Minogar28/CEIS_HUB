import { useState } from 'react';
import { toast } from 'sonner';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { ApiError } from '@/helpers/apiError';
import {
  createBoardPeriod,
  deleteBoardPeriod,
  listBoardPeriods,
  updateBoardPeriod,
  type BoardPeriodPayload,
} from '@/services/ceis.service';
import type { BoardPeriod } from '@/types/ceis.types';

/** Periodos de la mesa: el elegido en el panel y su CRUD. */
export function useBoardPeriods() {
  const resource = useAsyncResource(listBoardPeriods, []);
  const periods = resource.data ?? [];
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected =
    periods.find((p) => p.id === selectedId) ?? periods.find((p) => p.isCurrent) ?? periods[0] ?? null;

  const [editing, setEditing] = useState<BoardPeriod | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<BoardPeriod | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const closeForm = () => {
    setEditing(null);
    setIsCreating(false);
  };

  /** Lanza el error: el formulario pinta los campos del backend. */
  const submit = async (payload: BoardPeriodPayload) => {
    if (editing) {
      await updateBoardPeriod(editing.id, payload);
      toast.success('Periodo actualizado');
    } else {
      const created = await createBoardPeriod(payload);
      setSelectedId(created.id);
      toast.success('Periodo creado. Ahora añade sus integrantes.');
    }
    closeForm();
    resource.reload();
  };

  const remove = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await deleteBoardPeriod(pendingDelete.id);
      toast.success('Periodo eliminado');
      setPendingDelete(null);
      setSelectedId(null);
      resource.reload();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo eliminar el periodo');
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    periods,
    selected,
    select: setSelectedId,
    isLoading: resource.isLoading,
    reload: resource.reload,
    editing,
    isCreating,
    setEditing,
    setIsCreating,
    closeForm,
    submit,
    pendingDelete,
    setPendingDelete,
    isDeleting,
    remove,
  };
}
