import { useMemo, useState } from 'react';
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
export function useCurriculum() {
  const [searchParams, setSearchParams] = useSearchParams();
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
  const passedSubjectCodes =
    passed.code === activeCode ? passed.codes : activeCode ? loadPassedSubjects(activeCode) : [];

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
  const groupedBySemester = useMemo(() => groupBySemester(filteredSubjects), [filteredSubjects]);

  const isPassed = (code: string) => passedSubjectCodes.includes(code);
  const hasUnmetPrerequisites = (subj: Subject) =>
    simulatorMode &&
    subj.prerequisites.length > 0 &&
    !subj.prerequisites.every((code) => passedSubjectCodes.includes(code));

  const onSubjectClick = (subj: Subject) => {
    if (simulatorMode) toggleSubjectPassed(subj.code);
    else setSelectedSubject(subj);
  };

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
    filteredCount: filteredSubjects.length,
    isPassed,
    hasUnmetPrerequisites,
    onSubjectClick,
    toggleFromModal,
    markSemesterPassed,
    resetSimulator,
  };
}
