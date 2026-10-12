import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { listUsers } from '@/services/user.service';
import { ApiError } from '@/helpers/apiError';
import type { SeedbedTutor } from '@/types/seedbeds.types';
import type { UserAccount } from '@/types/security.types';

interface UseTutorSearchOptions {
  tutors: SeedbedTutor[];
  onChange: (tutors: SeedbedTutor[]) => void;
  /** El propio semillero, para excluirlo al buscar candidatos que ya tutoran otro. */
  currentSeedbedId?: string;
  readOnly?: boolean;
}

/**
 * Búsqueda de candidatos a tutor con debounce + alta/baja/edición de la lista
 * de tutores asignados. Un profesor solo puede tutorar un semillero a la vez.
 */
export function useTutorSearch({ tutors, onChange, currentSeedbedId, readOnly = false }: UseTutorSearchOptions) {
  const [search, setSearch] = useState('');
  const [candidates, setCandidates] = useState<UserAccount[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Recarga los candidatos con un pequeño debounce mientras el admin escribe.
  // Con menos de 2 caracteres no se consulta; `visibleCandidates` (derivado más
  // abajo) ya se encarga de no mostrar resultados obsoletos en ese caso, así
  // no hace falta limpiar `candidates` desde el efecto.
  useEffect(() => {
    if (readOnly) return;
    const term = search.trim();
    if (term.length < 2) return;

    const timer = setTimeout(() => {
      setIsLoading(true);
      listUsers({ search: term, limit: 8 })
        .then((res) => setCandidates(res.data))
        .catch((error) => {
          toast.error(error instanceof ApiError ? error.message : 'No se pudo buscar usuarios');
        })
        .finally(() => setIsLoading(false));
    }, 300);

    return () => clearTimeout(timer);
  }, [search, readOnly]);

  // Con menos de 2 caracteres no se muestra el último resultado obsoleto.
  const visibleCandidates = search.trim().length >= 2 ? candidates : [];

  const alreadyTutoredElsewhere = (user: UserAccount) =>
    !!user.tutoredSeedbedId && user.tutoredSeedbedId !== currentSeedbedId;

  const addTutor = (user: UserAccount) => {
    if (tutors.some((t) => t.userId === user.id)) return;
    if (alreadyTutoredElsewhere(user)) {
      toast.error(`${user.name} ya tutora otro semillero. Un profesor solo puede tutorar uno.`);
      return;
    }
    onChange([...tutors, { userId: user.id, name: user.name, email: user.email }]);
    setSearch('');
    setCandidates([]);
  };

  const removeTutor = (userId: string) => {
    onChange(tutors.filter((t) => t.userId !== userId));
  };

  const updateDepartment = (userId: string, department: string) => {
    onChange(tutors.map((t) => (t.userId === userId ? { ...t, department } : t)));
  };

  return {
    search,
    setSearch,
    visibleCandidates,
    isLoading,
    alreadyTutoredElsewhere,
    addTutor,
    removeTutor,
    updateDepartment,
  };
}
