import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { getCurriculum, listCurricula } from '@/services/curriculum.service';
import type { KnowledgeArea, Subject } from '@/types/curriculum.types';
import {
  approveSubjects,
  clearPassedSubjects,
  countApprovedCredits,
  filterSubjects,
  groupBySemester,
  listNames,
  loadPassedSubjects,
  missingPrerequisites,
  passedDependents,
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

  /**
   * Marca o desmarca una materia sin romper la cadena: no se aprueba si falta un
   * prerrequisito, y al desmarcarla se desmarcan también las que dependen de ella.
   * `announce` avisa también cuando todo sale bien (desde el detalle, donde no se ve la malla).
   */
  const toggleSubjectPassed = (code: string, announce = false) => {
    const subject = subjects.find((s) => s.code === code);
    if (!subject) return;
    if (passedSubjectCodes.includes(code)) {
      const dependents = passedDependents(subjects, code, passedSubjectCodes);
      const removed = new Set([code, ...dependents.map((s) => s.code)]);
      updatePassed(passedSubjectCodes.filter((c) => !removed.has(c)));
      if (dependents.length)
        toast.info(`Desmarcaste «${subject.name}». También se desmarcó ${listNames(dependents)}, porque la exige${dependents.length > 1 ? 'n' : ''} como prerrequisito.`);
      else if (announce) toast.success(`«${subject.name}» desmarcada`);
      return;
    }
    const missing = missingPrerequisites(subject, subjects, passedSubjectCodes);
    if (missing.length) {
      toast.error(`No puedes aprobar «${subject.name}» todavía`, {
        description: `Falta aprobar ${missing.length > 1 ? 'sus prerrequisitos' : 'su prerrequisito'} ${listNames(missing)}.`,
      });
      return;
    }
    updatePassed([...passedSubjectCodes, code]);
    if (announce) toast.success(`«${subject.name}» marcada como aprobada`);
  };

  const markSemesterPassed = (semesterNum: number) => {
    const semCodes = subjects.filter((s) => s.semester === semesterNum).map((s) => s.code);
    const result = approveSubjects(subjects, semCodes, passedSubjectCodes);
    if (result.added.length) updatePassed(result.codes);
    if (!result.blocked.length) {
      toast.success(`Semestre ${semesterNum} marcado como aprobado`);
      return;
    }
    const detail = result.blocked.map(({ subject, missing }) => `${subject.name} (falta ${missing.map((m) => m.name).join(', ')})`).join('; ');
    const message = result.added.length
      ? `Aprobaste ${result.added.length} materia${result.added.length > 1 ? 's' : ''} del semestre ${semesterNum}; ${result.blocked.length} quedan pendientes`
      : `No se pudo aprobar ninguna materia del semestre ${semesterNum}`;
    toast.warning(message, { description: `Les faltan prerrequisitos: ${detail}.` });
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

  const toggleFromModal = (subj: Subject) => toggleSubjectPassed(subj.code, true);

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
