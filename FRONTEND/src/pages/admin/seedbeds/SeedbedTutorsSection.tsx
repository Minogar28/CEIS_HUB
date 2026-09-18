import React, { useEffect, useState } from 'react';
import { Search, UserPlus, X } from 'lucide-react';
import { toast } from 'sonner';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { listUsers } from '@/services/userService';
import { ApiError } from '@/lib/apiError';
import type { SeedbedTutor } from '@/types/seedbed.types';
import type { UserAccount } from '@/types/security.types';

export interface SeedbedTutorsSectionProps {
  tutors: SeedbedTutor[];
  onChange: (tutors: SeedbedTutor[]) => void;
  /** El propio semillero, para excluirlo al buscar candidatos que ya tutoran otro. */
  currentSeedbedId?: string;
  /**
   * Un tutor sin seedbeds.update ve la lista pero no puede tocarla: asignar
   * tutores sigue siendo decisión del admin/CEIS, no del propio profesor.
   */
  readOnly?: boolean;
}

/**
 * Buscador + lista de tutores asignados a un semillero. Cada tutor es una
 * cuenta de usuario real (no texto libre): se busca por nombre/correo entre
 * las cuentas existentes y se añade a la lista, con un campo opcional de
 * "departamento" propio de esa asignación.
 */
export const SeedbedTutorsSection: React.FC<SeedbedTutorsSectionProps> = ({
  tutors,
  onChange,
  currentSeedbedId,
  readOnly = false,
}) => {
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

  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-4">
        <h3 className="text-sm font-bold text-fg">Tutores</h3>
        <p className="text-xs text-fg-muted mt-0.5">
          {readOnly
            ? 'Docentes asignados a este semillero. Solo un administrador puede cambiar esta lista.'
            : 'Busca una cuenta ya existente para asignarla como tutora. Un profesor tutora a lo sumo un semillero.'}
        </p>
      </div>

      <div className="space-y-3">
        {tutors.length === 0 && (
          <p className="text-xs text-fg-subtle italic">Este semillero aún no tiene tutor asignado.</p>
        )}

        {tutors.map((tutor) => (
          <div
            key={tutor.userId}
            className="flex items-start gap-3 p-3 rounded-xl bg-surface-2 border border-border"
          >
            <div className="shrink-0 w-9 h-9 rounded-xl bg-ceis-primary/10 text-ceis-primary flex items-center justify-center text-xs font-bold">
              {tutor.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <div>
                <p className="text-sm font-semibold text-fg truncate">{tutor.name}</p>
                <p className="text-xs text-fg-muted truncate">{tutor.email}</p>
              </div>
              {!readOnly && (
                <Input
                  placeholder="Departamento (opcional)"
                  value={tutor.department ?? ''}
                  onChange={(e) => updateDepartment(tutor.userId, e.target.value)}
                  className="text-xs"
                />
              )}
              {readOnly && tutor.department && (
                <p className="text-xs text-fg-subtle">{tutor.department}</p>
              )}
            </div>
            {!readOnly && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeTutor(tutor.userId)}
                title="Quitar tutor"
                className="p-2 shrink-0 hover:text-rose-600"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        ))}
      </div>

      {!readOnly && (
        <div className="relative mt-4">
          <Input
            placeholder="Buscar por nombre o correo institucional…"
            leftIcon={<Search className="w-4 h-4" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {(visibleCandidates.length > 0 || isLoading) && (
            <div className="absolute z-10 mt-1.5 w-full bg-surface border border-border rounded-2xl shadow-xl overflow-hidden">
              {isLoading ? (
                <p className="px-4 py-3 text-xs text-fg-muted">Buscando…</p>
              ) : (
                visibleCandidates.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => addTutor(user)}
                    disabled={tutors.some((t) => t.userId === user.id)}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left hover:bg-surface-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4 text-fg-subtle shrink-0" />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-fg truncate">
                        {user.name}
                      </span>
                      <span className="block text-xs text-fg-muted truncate">
                        {user.email}
                        {alreadyTutoredElsewhere(user) && ' · ya tutora otro semillero'}
                      </span>
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </Card>
  );
};

export default SeedbedTutorsSection;
