import { useState } from 'react';
import { toast } from 'sonner';
import { ACCOUNT_CREATED } from '../helpers/ceis';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useCrudResource } from '@/hooks/useCrudResource';
import {
  createRepresentative,
  deleteRepresentative,
  listRepresentatives,
  updateRepresentative,
  type RepresentativePayload,
} from '@/services/ceis.service';
import type { SemesterRepresentative } from '@/types/ceis.types';
import { bySemester } from '../helpers/ceis';

/** Representante que se edita, o el semestre en el que se va a agregar uno. */
export interface RepresentativeDraft {
  semester: number;
  representative?: SemesterRepresentative;
}

/** Representantes de un periodo: hasta ocho por semestre. */
export function useRepresentatives(periodId: string) {
  const { data, isLoading, error, reload } = useAsyncResource(
    () => listRepresentatives({ periodId, includeInactive: true }),
    [periodId]
  );
  const [draft, setDraft] = useState<RepresentativeDraft | null>(null);
  const [shift, setShift] = useState('all');
  const representatives = data ?? [];
  const semesters = bySemester(representatives, shift);

  const { pendingDelete, setPendingDelete, isDeleting, remove } = useCrudResource<SemesterRepresentative>({
    destroy: (representative) => deleteRepresentative(representative.id),
    onDeleted: reload,
    deletedMessage: (representative) => `${representative.name} ya no es representante`,
    deleteErrorMessage: 'No se pudo eliminar el representante',
  });

  const submit = async (payload: RepresentativePayload) => {
    const current = draft?.representative;
    const saved = current ? await updateRepresentative(current.id, payload) : await createRepresentative({ ...payload, periodId });
    toast.success(current ? 'Representante actualizado' : 'Representante agregado', saved.accountCreated ? { description: ACCOUNT_CREATED } : undefined);
    setDraft(null);
    reload();
  };

  return {
    total: representatives.length,
    semesters,
    /** Semestres sin cupo: no se ofrecen en el formulario. */
    full: semesters.filter((s) => s.free === 0).map((s) => s.semester),
    takenEmails: representatives.flatMap((rep) => (rep.email ? [rep.email.toLowerCase()] : [])),
    isLoading,
    error,
    reload,
    shift,
    setShift,
    draft,
    setDraft,
    submit,
    pendingDelete,
    setPendingDelete,
    isDeleting,
    remove,
  };
}
