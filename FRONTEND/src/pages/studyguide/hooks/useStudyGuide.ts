import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { getStudyGuide, listCurricula } from '@/services/curriculum.service';
import { pickDefaultCurriculum } from '@/pages/curriculum/helpers/curriculum';
import type { GuideSubject } from '@/types/curriculum.types';

/**
 * Guía de estudio: versión del pensum (?pensum=CÓDIGO, compartible) y semestre
 * elegido. La guía se pide completa una vez y se filtra en cliente.
 */
export function useStudyGuide() {
  const [searchParams, setSearchParams] = useSearchParams();
  const versions = useAsyncResource(() => listCurricula(), []);
  const curricula = useMemo(() => versions.data ?? [], [versions.data]);

  const requestedCode = searchParams.get('pensum');
  const activeCode = (curricula.find((c) => c.code === requestedCode) ?? pickDefaultCurriculum(curricula))?.code ?? null;

  const guide = useAsyncResource(
    () => (activeCode ? getStudyGuide(activeCode) : Promise.resolve(null)),
    [activeCode]
  );
  const data = guide.data;

  const allSubjects = useMemo(() => data?.subjects ?? [], [data]);
  const semesters = useMemo(() => [...new Set(allSubjects.map((s) => s.semester))].sort((a, b) => a - b), [allSubjects]);

  const [chosenSemester, setChosenSemester] = useState<number | null>(null);
  const semester = chosenSemester ?? semesters[0] ?? null;

  const tips = useMemo(() => (data?.tips ?? []).filter((t) => t.semester === semester), [data, semester]);
  const subjects = useMemo(() => allSubjects.filter((s) => s.semester === semester), [allSubjects, semester]);

  const selectCurriculum = (code: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('pensum', code);
        return next;
      },
      { replace: true }
    );
    setChosenSemester(null);
  };

  return {
    curricula,
    activeCode,
    selectCurriculum,
    isLoading: versions.isLoading || guide.isLoading,
    error: versions.error ?? guide.error,
    reload: () => {
      versions.reload();
      guide.reload();
    },
    subjects,
    allSubjects,
    semesters,
    semester,
    setSemester: setChosenSemester,
    tips,
  };
}

export type { GuideSubject };
