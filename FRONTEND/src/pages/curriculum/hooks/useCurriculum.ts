import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { getCurriculum, listCurricula } from '@/services/curriculum.service';
import type { KnowledgeArea, Subject } from '@/types/curriculum.types';
import {
  clearPassedSubjects,
  countApprovedCredits,
  filterSubjects,
  groupBySemester,
  loadPassedSubjects,
  pickDefaultCurriculum,
  savePassedSubjects,
  semestersOf,
  totalCredits,
} from '../helpers/curriculum';

/**
 * Pensum público: versión elegida (?pensum=CÓDIGO, compartible), filtros y
 * simulador de progreso guardado por versión en localStorage.
 */
export type CurriculumView = 'malla' | 'lista';

/** En pantallas angostas la malla obliga a desplazarse en dos ejes: ahí arranca la lista. */
const defaultView = (): CurriculumView =>
  typeof window !== 'undefined' && window.matchMedia?.('(max-width: 1023px)').matches ? 'lista' : 'malla';

export function useCurriculum() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedView = searchParams.get('vista');
  const [fallbackView] = useState(defaultView);
  const view: CurriculumView = requestedView === 'malla' || requestedView === 'lista' ? requestedView : fallbackView;
  const setView = (next: CurriculumView) =>
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        params.set('vista', next);
        return params;
      },
      { replace: true }
    );
  const versions = useAsyncResource(() => listCurricula(), []);
  const curricula = useMemo(() => versions.data ?? [], [versions.data]);

  const requestedCode = searchParams.get('pensum');
  const activeSummary =
    curricula.find((c) => c.code === requestedCode) ?? pickDefaultCurriculum(curricula);
  const activeCode = activeSummary?.code ?? null;

  const detail = useAsyncResource(
    () => (activeCode ? getCurriculum(activeCode) : Promise.resolve(null)),
    [activeCode]
  );
  const curriculum = detail.data;
  const subjects = useMemo(() => curriculum?.subjects ?? [], [curriculum]);

  const [selectedSemester, setSelectedSemester] = useState<number | 'all'>('all');
  const [selectedArea, setSelectedArea] = useState<KnowledgeArea | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [simulatorMode, setSimulatorMode] = useState(false);

  // El avance pertenece a una versión: si cambia la versión se lee el de la nueva
  const [passed, setPassed] = useState<{ code: string | null; codes: string[] }>({ code: null, codes: [] });
  const passedSubjectCodes = useMemo(
    () => (passed.code === activeCode ? passed.codes : activeCode ? loadPassedSubjects(activeCode) : []),
    [passed, activeCode]
  );

  const updatePassed = (codes: string[]) => {
    if (!activeCode) return;
    savePassedSubjects(activeCode, codes);
    setPassed({ code: activeCode, codes });
  };

  const selectCurriculum = (code: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('pensum', code);
        return next;
      },
      { replace: true }
    );
    setSelectedSemester('all');
    setSelectedArea('all'); // cada pensum tiene sus propias áreas
  };

  const toggleSubjectPassed = (code: string) =>
    updatePassed(
      passedSubjectCodes.includes(code)
        ? passedSubjectCodes.filter((c) => c !== code)
        : [...passedSubjectCodes, code]
    );

  const markSemesterPassed = (semesterNum: number) => {
    const semCodes = subjects.filter((s) => s.semester === semesterNum).map((s) => s.code);
    updatePassed(Array.from(new Set([...passedSubjectCodes, ...semCodes])));
    toast.success(`Semestre ${semesterNum} marcado como aprobado`);
  };

  const resetSimulator = () => {
    if (activeCode) clearPassedSubjects(activeCode);
    setPassed({ code: activeCode, codes: [] });
    toast.info('Simulador reiniciado');
  };

  const programCredits = totalCredits(subjects);
  const approvedCredits = countApprovedCredits(subjects, passedSubjectCodes);
  const progressPercentage = programCredits ? Math.round((approvedCredits / programCredits) * 100) : 0;

  const semesters = useMemo(() => semestersOf(subjects), [subjects]);
  const filteredSubjects = useMemo(
    () => filterSubjects(subjects, selectedSemester, selectedArea, searchTerm),
    [subjects, selectedSemester, selectedArea, searchTerm]
  );
  const matchingCodes = useMemo(() => new Set(filteredSubjects.map((s) => s.code)), [filteredSubjects]);
  const groupedBySemester = useMemo(() => groupBySemester(filteredSubjects), [filteredSubjects]);

  const isPassed = (code: string) => passedSubjectCodes.includes(code);
  // Estables: la malla vuelve a pintar sus nodos solo cuando cambian de verdad
  const hasUnmetPrerequisites = useCallback(
    (subj: Subject) =>
      simulatorMode && subj.prerequisites.length > 0 && !subj.prerequisites.every((code) => passedSubjectCodes.includes(code)),
    [simulatorMode, passedSubjectCodes]
  );

  const toggleRef = useRef(toggleSubjectPassed);
  const markRef = useRef(markSemesterPassed);
  useEffect(() => {
    toggleRef.current = toggleSubjectPassed;
    markRef.current = markSemesterPassed;
  });
  const onSubjectClick = useCallback(
    (subj: Subject) => {
      if (simulatorMode) toggleRef.current(subj.code);
      else setSelectedSubject(subj);
    },
    [simulatorMode]
  );
  const onMarkSemesterPassed = useCallback((semester: number) => markRef.current(semester), []);

  const toggleFromModal = (subj: Subject) => {
    const wasPassed = isPassed(subj.code);
    toggleSubjectPassed(subj.code);
    toast.success(wasPassed ? 'Materia desmarcada' : 'Materia marcada como aprobada');
  };

  return {
    curricula,
    curriculum,
    activeCode,
    selectCurriculum,
    isLoading: versions.isLoading || detail.isLoading,
    error: versions.error ?? detail.error,
    reload: () => {
      versions.reload();
      detail.reload();
    },
    subjects,
    semesters,
    programCredits,
    selectedSemester,
    setSelectedSemester,
    selectedArea,
    setSelectedArea,
    searchTerm,
    setSearchTerm,
    selectedSubject,
    setSelectedSubject,
    simulatorMode,
    setSimulatorMode,
    passedSubjectCodes,
    approvedCredits,
    progressPercentage,
    groupedBySemester,
    matchingCodes,
    view,
    setView,
    onMarkSemesterPassed,
    filteredCount: filteredSubjects.length,
    isPassed,
    hasUnmetPrerequisites,
    onSubjectClick,
    toggleFromModal,
    markSemesterPassed,
    resetSimulator,
  };
}
