import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { SUBJECTS_DATA, TOTAL_PROGRAM_CREDITS } from '@/mocks/curriculumData';
import type { KnowledgeArea, Subject } from '@/types/curriculum.types';
import {
  clearPassedSubjects,
  countApprovedCredits,
  filterSubjects,
  groupBySemester,
  loadPassedSubjects,
  savePassedSubjects,
} from '../helpers/curriculum';

/** Filtros del pensum + simulador de progreso persistido en localStorage. */
export function useCurriculum() {
  const [selectedSemester, setSelectedSemester] = useState<number | 'all'>('all');
  const [selectedArea, setSelectedArea] = useState<KnowledgeArea | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  // Modo Simulador de Progreso
  const [simulatorMode, setSimulatorMode] = useState(false);
  const [passedSubjectCodes, setPassedSubjectCodes] = useState<string[]>(loadPassedSubjects);

  const toggleSubjectPassed = (code: string) => {
    setPassedSubjectCodes((prev) => {
      const updated = prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code];
      savePassedSubjects(updated);
      return updated;
    });
  };

  const markSemesterPassed = (semesterNum: number) => {
    const semCodes = SUBJECTS_DATA.filter((s) => s.semester === semesterNum).map((s) => s.code);
    setPassedSubjectCodes((prev) => {
      const combined = Array.from(new Set([...prev, ...semCodes]));
      savePassedSubjects(combined);
      return combined;
    });
    toast.success(`Semestre ${semesterNum} marcado como aprobado`);
  };

  const resetSimulator = () => {
    setPassedSubjectCodes([]);
    clearPassedSubjects();
    toast.info('Simulador reiniciado');
  };

  // Cálculo de créditos y métricas
  const approvedCredits = useMemo(
    () => countApprovedCredits(passedSubjectCodes),
    [passedSubjectCodes]
  );
  const progressPercentage = Math.round((approvedCredits / TOTAL_PROGRAM_CREDITS) * 100);

  // Filtrado y agrupación de materias
  const filteredSubjects = useMemo(
    () => filterSubjects(SUBJECTS_DATA, selectedSemester, selectedArea, searchTerm),
    [selectedSemester, selectedArea, searchTerm]
  );
  const groupedBySemester = useMemo(() => groupBySemester(filteredSubjects), [filteredSubjects]);

  const isPassed = (code: string) => passedSubjectCodes.includes(code);
  const hasUnmetPrerequisites = (subj: Subject) =>
    simulatorMode &&
    subj.prerequisites.length > 0 &&
    !subj.prerequisites.every((code) => passedSubjectCodes.includes(code));

  const onSubjectClick = (subj: Subject) => {
    if (simulatorMode) {
      toggleSubjectPassed(subj.code);
    } else {
      setSelectedSubject(subj);
    }
  };

  const toggleFromModal = (subj: Subject) => {
    toggleSubjectPassed(subj.code);
    toast.success(isPassed(subj.code) ? 'Materia desmarcada' : 'Materia marcada como aprobada');
  };

  return {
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
    isPassed,
    hasUnmetPrerequisites,
    onSubjectClick,
    toggleSubjectPassed,
    toggleFromModal,
    markSemesterPassed,
    resetSimulator,
  };
}
