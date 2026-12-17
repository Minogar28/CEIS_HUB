import { useState } from 'react';
import { toast } from 'sonner';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { ApiError } from '@/helpers/apiError';
import {
  createRepresentative,
  deleteRepresentative,
  listRepresentatives,
  updateRepresentative,
  type RepresentativePayload,
} from '@/services/ceis.service';
import type { SemesterRepresentative, Shift } from '@/types/ceis.types';

/** Hueco del tablero: semestre + jornada, con o sin representante. */
export interface RepresentativeSlot {
  semester: number;
  shift: Shift;
  representative?: SemesterRepresentative;
}

/** Representantes de un periodo (1-10 × diurna/nocturna). */
export function useRepresentatives(periodId: string | null, onChanged?: () => void) {
  const resource = useAsyncResource(
    () => (periodId ? listRepresentatives({ periodId, includeInactive: true }) : Promise.resolve([])),
    [periodId]
  );
  const representatives = resource.data ?? [];
  const [editing, setEditing] = useState<RepresentativeSlot | null>(null);
  const [pendingDelete, setPendingDelete] = useState<SemesterRepresentative | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const refresh = () => {
    resource.reload();
    onChanged?.();
  };

  const submit = async (payload: RepresentativePayload) => {
    const current = editing?.representative;
    if (current) await updateRepresentative(current.id, payload);
    else await createRepresentative({ ...payload, periodId: periodId ?? undefined });
    toast.success(current ? 'Representante actualizado' : 'Representante añadido');
    setEditing(null);
    refresh();
  };

  const remove = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await deleteRepresentative(pendingDelete.id);
      toast.success('Representante eliminado');
      setPendingDelete(null);
      refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo eliminar el representante');
    } finally {
      setIsDeleting(false);
    }
  };

  return { representatives, isLoading: resource.isLoading, editing, setEditing, submit, pendingDelete, setPendingDelete, isDeleting, remove };
}
