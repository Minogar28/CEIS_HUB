import { toast } from 'sonner';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useCrudResource } from '@/hooks/useCrudResource';
import {
  createBoardPeriod,
  deleteBoardPeriod,
  listBoardPeriods,
  updateBoardPeriod,
  type BoardPeriodPayload,
} from '@/services/ceis.service';
import type { BoardPeriod } from '@/types/ceis.types';

interface BoardPeriodsOptions {
  onCreated?: (period: BoardPeriod) => void;
  onDeleted?: () => void;
}

/** Periodos del CEIS y su CRUD. */
export function useBoardPeriods({ onCreated, onDeleted }: BoardPeriodsOptions = {}) {
  const { data, isLoading, error, reload } = useAsyncResource(listBoardPeriods, []);

  const crud = useCrudResource<BoardPeriod>({
    destroy: (period) => deleteBoardPeriod(period.id),
    onDeleted: () => (onDeleted ? onDeleted() : reload()),
    deletedMessage: () => 'Periodo eliminado',
    deleteErrorMessage: 'No se pudo eliminar el periodo',
  });
  const { editing, closeForm } = crud;

  /** Lanza el error: el formulario pinta los campos del backend. */
  const submit = async (payload: BoardPeriodPayload) => {
    if (editing) {
      await updateBoardPeriod(editing.id, payload);
      toast.success('Periodo actualizado');
      closeForm();
      reload();
      return;
    }
    const created = await createBoardPeriod(payload);
    toast.success('Periodo creado. Ahora agrega su junta directiva y sus representantes.');
    closeForm();
    if (onCreated) onCreated(created);
    else reload();
  };

  return { ...crud, periods: data ?? [], isLoading, error, reload, submit };
}
