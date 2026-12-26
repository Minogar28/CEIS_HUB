import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { listCurricula } from '@/services/curriculum.service';
import { getStudyGuide } from '@/services/studyGuide.service';
import { pickDefaultCurriculum } from '@/pages/curriculum/helpers/curriculum';
import { CURRICULUM_SHIFT_LABELS } from '@/types/curriculum.types';

/**
 * Pensum del simulador (?pensum=CÓDIGO en la URL) y todas sus asignaturas, de la guía pública.
 * El estudiante elige cuáles simular: puede cursar materias de varios semestres a la vez.
 */
export function useSimulatorScope() {
  const [searchParams, setSearchParams] = useSearchParams();

  const versions = useAsyncResource(() => listCurricula(), []);
  const curricula = useMemo(
    () => [...(versions.data ?? [])].sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent) || b.year - a.year),
    [versions.data]
  );

  const requestedCode = searchParams.get('pensum');
  const curriculum = curricula.find((c) => c.code === requestedCode) ?? pickDefaultCurriculum(curricula) ?? null;
  const activeCode = curriculum?.code ?? null;

  const guide = useAsyncResource(() => (activeCode ? getStudyGuide(activeCode) : Promise.resolve(null)), [activeCode]);
  const subjects = useMemo(
    () => [...(guide.data?.subjects ?? [])].sort((a, b) => a.semester - b.semester || a.name.localeCompare(b.name, 'es')),
    [guide.data]
  );

  const setParam = (changes: Record<string, string | null>) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(changes).forEach(([key, value]) => (value === null ? next.delete(key) : next.set(key, value)));
        return next;
      },
      { replace: true }
    );

  const curriculumOptions = curricula.map((c) => ({
    value: c.code,
    label: c.name,
    description: `${c.code} · ${c.year} · ${CURRICULUM_SHIFT_LABELS[c.shift] ?? 'Diurna'}${c.isCurrent ? '' : ' · no vigente'}`,
  }));

  return {
    curricula,
    curriculum,
    curriculumOptions,
    selectCurriculum: (code: string) => setParam({ pensum: code, semestre: null }),
    subjects,
    isLoading: versions.isLoading || guide.isLoading,
    error: versions.error ?? guide.error,
    reload: () => {
      versions.reload();
      guide.reload();
    },
  };
}
