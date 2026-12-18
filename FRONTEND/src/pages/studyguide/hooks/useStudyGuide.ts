import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { normalizeText } from '@/helpers/text';
import { listCurricula } from '@/services/curriculum.service';
import { getStudyGuide } from '@/services/studyGuide.service';
import { pickDefaultCurriculum } from '@/pages/curriculum/helpers/curriculum';
import type { SelectOption } from '@/components/ui/Select';
import { CURRICULUM_SHIFT_LABELS } from '@/types/curriculum.types';
import type { GuideSubject } from '@/types/studyGuide.types';

/**
 * Guía de estudio. Pensum (?pensum=CÓDIGO) y semestre (?semestre=N) viven en la URL,
 * así un enlace abre la misma vista. La guía se pide completa una vez y se filtra en cliente.
 */
export function useStudyGuide() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');

  const versions = useAsyncResource(() => listCurricula(), []);
  const curricula = useMemo(
    // Vigentes primero, y dentro de cada grupo el más reciente arriba
    () => [...(versions.data ?? [])].sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent) || b.year - a.year),
    [versions.data]
  );

  const requestedCode = searchParams.get('pensum');
  const curriculum = curricula.find((c) => c.code === requestedCode) ?? pickDefaultCurriculum(curricula) ?? null;
  const activeCode = curriculum?.code ?? null;

  const guide = useAsyncResource(() => (activeCode ? getStudyGuide(activeCode) : Promise.resolve(null)), [activeCode]);
  const data = guide.data;

  const allSubjects = useMemo(() => data?.subjects ?? [], [data]);
  const semesters = useMemo(() => [...new Set(allSubjects.map((s) => s.semester))].sort((a, b) => a - b), [allSubjects]);

  const requestedSemester = Number(searchParams.get('semestre'));
  const semester = semesters.includes(requestedSemester) ? requestedSemester : (semesters[0] ?? null);

  const tips = useMemo(() => (data?.tips ?? []).filter((t) => t.semester === semester), [data, semester]);
  const subjects = useMemo(() => allSubjects.filter((s) => s.semester === semester), [allSubjects, semester]);

  /** Asignaturas del semestre que coinciden con la búsqueda (nombre, código o recurso). */
  const visibleCodes = useMemo(() => {
    const needle = normalizeText(search.trim());
    if (!needle) return null;
    return new Set(
      subjects
        .filter((s) => normalizeText([s.name, s.code, ...s.resources.map((r) => r.title)].join(' ')).includes(needle))
        .map((s) => s.code)
    );
  }, [subjects, search]);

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
    description: `${c.code} · ${c.year} · ${CURRICULUM_SHIFT_LABELS[c.shift] ?? 'Diurna'} · ${c.subjectsCount} materias${c.isCurrent ? '' : ' · no vigente'}`,
  }));
  const semesterOptions: SelectOption[] = semesters.map((s) => ({ value: String(s), label: `Semestre ${s}` }));

  return {
    curricula,
    curriculum,
    curriculumOptions,
    // Otro pensum: vuelve a su primer semestre
    selectCurriculum: (code: string) => setParam({ pensum: code, semestre: null }),
    semesters,
    semesterOptions,
    semester,
    setSemester: (value: number) => setParam({ semestre: String(value) }),
    search,
    setSearch,
    visibleCodes,
    isLoading: versions.isLoading || guide.isLoading,
    error: versions.error ?? guide.error,
    reload: () => {
      versions.reload();
      guide.reload();
    },
    subjects,
    tips,
  };
}

export type { GuideSubject };
