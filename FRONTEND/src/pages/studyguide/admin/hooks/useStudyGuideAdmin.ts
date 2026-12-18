import { useMemo, useState } from 'react';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { normalizeText } from '@/helpers/text';
import { listCurricula } from '@/services/curriculum.service';
import { getStudyGuide } from '@/services/studyGuide.service';
import { pickDefaultCurriculum } from '@/pages/curriculum/helpers/curriculum';
import { CURRICULUM_SHIFT_LABELS } from '@/types/curriculum.types';
import type { GuideSubject } from '@/types/studyGuide.types';

/**
 * Administración de la guía de estudio: se elige un pensum y se le cargan tips por semestre
 * y recursos por asignatura. Las asignaturas solo se leen: se editan en el módulo Pensum.
 */
export function useStudyGuideAdmin() {
  const versions = useAsyncResource(() => listCurricula(), []);
  const curricula = useMemo(
    () => [...(versions.data ?? [])].sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent) || b.year - a.year),
    [versions.data]
  );
  const [code, setCode] = useState<string | null>(null);
  const curriculum = curricula.find((c) => c.code === code) ?? pickDefaultCurriculum(curricula) ?? null;

  const guide = useAsyncResource(() => (curriculum ? getStudyGuide(curriculum.code) : Promise.resolve(null)), [curriculum?.code]);
  const subjects = useMemo(() => guide.data?.subjects ?? [], [guide.data]);
  const tips = useMemo(() => guide.data?.tips ?? [], [guide.data]);
  const semesters = useMemo(() => [...new Set(subjects.map((s) => s.semester))].sort((a, b) => a - b), [subjects]);

  const [semester, setSemester] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const needle = normalizeText(search.trim());
    return subjects.filter(
      (s: GuideSubject) =>
        (semester === 'all' || String(s.semester) === semester) &&
        (!needle || normalizeText([s.name, s.code, ...s.resources.map((r) => r.title)].join(' ')).includes(needle))
    );
  }, [subjects, semester, search]);

  const curriculumOptions = curricula.map((c) => ({
    value: c.code,
    label: c.name,
    description: `${c.code} · ${c.year} · ${CURRICULUM_SHIFT_LABELS[c.shift] ?? 'Diurna'} · ${c.subjectsCount ?? 0} materias${c.isCurrent ? '' : ' · no vigente'}`,
  }));
  const semesterOptions = [{ value: 'all', label: 'Todos los semestres' }, ...semesters.map((s) => ({ value: String(s), label: `Semestre ${s}` }))];

  return {
    versions,
    curricula,
    curriculum,
    selectCurriculum: (next: string) => {
      setCode(next);
      setSemester('all');
    },
    guide,
    subjects,
    filtered,
    tips,
    semesters,
    semester,
    setSemester,
    search,
    setSearch,
    curriculumOptions,
    semesterOptions,
    resourcesCount: subjects.reduce((acc, s) => acc + s.resources.length, 0),
  };
}
