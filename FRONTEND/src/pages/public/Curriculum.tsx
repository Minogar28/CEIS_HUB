import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  CheckCircle2,
  Lock,
  Unlock,
  GraduationCap,
  Sparkles,
  ArrowRight,
  X,
  RotateCcw,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import {
  SUBJECTS_DATA,
  AREA_FILTERS,
  TOTAL_PROGRAM_CREDITS,
} from '@/data/curriculumData';
import type { Subject, KnowledgeArea } from '@/types/curriculum.types';

export const Curriculum: React.FC = () => {
  const [selectedSemester, setSelectedSemester] = useState<number | 'all'>('all');
  const [selectedArea, setSelectedArea] = useState<KnowledgeArea | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  // Modo Simulador de Progreso
  const [simulatorMode, setSimulatorMode] = useState(false);
  const [passedSubjectCodes, setPassedSubjectCodes] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ceis_passed_subjects');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const toggleSubjectPassed = (code: string) => {
    setPassedSubjectCodes((prev) => {
      const updated = prev.includes(code)
        ? prev.filter((c) => c !== code)
        : [...prev, code];
      localStorage.setItem('ceis_passed_subjects', JSON.stringify(updated));
      return updated;
    });
  };

  const markSemesterPassed = (semesterNum: number) => {
    const semCodes = SUBJECTS_DATA.filter((s) => s.semester === semesterNum).map(
      (s) => s.code
    );
    setPassedSubjectCodes((prev) => {
      const combined = Array.from(new Set([...prev, ...semCodes]));
      localStorage.setItem('ceis_passed_subjects', JSON.stringify(combined));
      return combined;
    });
    toast.success(`Semestre ${semesterNum} marcado como aprobado`);
  };

  const resetSimulator = () => {
    setPassedSubjectCodes([]);
    localStorage.removeItem('ceis_passed_subjects');
    toast.info('Simulador reiniciado');
  };

  // Cálculo de créditos y métricas
  const approvedCredits = useMemo(() => {
    return SUBJECTS_DATA.filter((s) => passedSubjectCodes.includes(s.code)).reduce(
      (acc, s) => acc + s.credits,
      0
    );
  }, [passedSubjectCodes]);

  const progressPercentage = Math.round(
    (approvedCredits / TOTAL_PROGRAM_CREDITS) * 100
  );

  // Filtrado de materias
  const filteredSubjects = useMemo(() => {
    return SUBJECTS_DATA.filter((subj) => {
      const matchesSemester =
        selectedSemester === 'all' || subj.semester === selectedSemester;
      const matchesArea =
        selectedArea === 'all' || subj.area === selectedArea;
      const matchesSearch =
        subj.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        subj.code.includes(searchTerm) ||
        subj.description.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSemester && matchesArea && matchesSearch;
    });
  }, [selectedSemester, selectedArea, searchTerm]);

  // Agrupación por semestres para la visualización
  const groupedBySemester = useMemo(() => {
    const groups: { [key: number]: Subject[] } = {};
    for (let i = 1; i <= 10; i++) {
      groups[i] = [];
    }
    filteredSubjects.forEach((subj) => {
      if (groups[subj.semester]) {
        groups[subj.semester].push(subj);
      }
    });
    return groups;
  }, [filteredSubjects]);

  const getSubjectByCode = (code: string) =>
    SUBJECTS_DATA.find((s) => s.code === code);

  return (
    <>
      <ScrollProgressBar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1c8793]/10 text-[#1c8793] text-xs font-semibold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Malla Curricular Oficial · Universidad de Cartagena</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-fg tracking-tight">
            Pensum Interactivo de Ingeniería de Sistemas
          </h1>
          <p className="text-fg-muted text-sm sm:text-base max-w-2xl">
            Explora las 52 asignaturas divididas en 10 semestres, consulta prerrequisitos y simula tu
            avance en la carrera.
          </p>
        </div>

        {/* Toggle Modo Simulador */}
        <div className="flex items-center gap-3 bg-surface p-3 rounded-2xl border border-border shadow-xs self-start md:self-auto">
          <div className="flex flex-col text-right">
            <span className="text-xs font-bold text-fg flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Simulador de Progreso
            </span>
            <span className="text-[10px] text-fg-muted">Marca materias aprobadas</span>
          </div>
          <button
            onClick={() => setSimulatorMode(!simulatorMode)}
            className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
              simulatorMode ? 'bg-[#1c8793] justify-end' : 'bg-border-strong justify-start'
            }`}
          >
            <div className="w-4 h-4 rounded-full bg-surface shadow-md" />
          </button>
        </div>
      </div>

      {/* Barra de Progreso del Simulador (si está activo) */}
      {simulatorMode && (
        <Card className="bg-gradient-to-r from-[#0f4c81] to-[#1c8793] text-white p-6 rounded-3xl shadow-xl border-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <GraduationCap className="w-6 h-6 text-amber-300" />
                <h3 className="font-bold text-lg">Tu Avance en el Programa</h3>
              </div>
              <p className="text-xs text-slate-200 mt-0.5">
                Haz clic en las materias para marcarlas como aprobadas y ver tus créditos acumulados
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-2xl font-black text-amber-300">{approvedCredits}</span>
                <span className="text-xs text-slate-200"> / {TOTAL_PROGRAM_CREDITS} créditos</span>
                <span className="block text-xs font-bold text-teal-200">{progressPercentage}% completado</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={resetSimulator}
                className="text-white/80 hover:text-white hover:bg-white/10 p-2"
                title="Reiniciar simulador"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="w-full bg-black/20 rounded-full h-3 overflow-hidden p-0.5 border border-white/20">
            <div
              className="bg-gradient-to-r from-amber-300 to-teal-300 h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </Card>
      )}

      {/* Controles de Filtrado */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          {/* Buscador */}
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fg-subtle" />
            <input
              type="text"
              placeholder="Buscar materia por nombre, código o tema..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-2xl bg-surface border border-border pl-10 pr-4 py-2.5 text-sm text-fg focus:outline-none focus:ring-4 focus:ring-[#1c8793]/15 focus:border-[#1c8793]"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-subtle hover:text-fg-muted"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Selector de Semestre Rápido */}
          <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto pb-1 scrollbar-none">
            <button
              onClick={() => setSelectedSemester('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer ${
                selectedSemester === 'all'
                  ? 'bg-[#1c8793] text-white shadow-xs'
                  : 'bg-surface text-fg-muted border border-border'
              }`}
            >
              Todos (1-10)
            </button>
            {Array.from({ length: 10 }, (_, i) => i + 1).map((sem) => (
              <button
                key={sem}
                onClick={() => setSelectedSemester(sem)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  selectedSemester === sem
                    ? 'bg-[#1c8793] text-white shadow-xs'
                    : 'bg-surface text-fg-muted border border-border hover:bg-surface-2'
                }`}
              >
                S{sem}
              </button>
            ))}
          </div>
        </div>

        {/* Chips de Áreas de Conocimiento */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {AREA_FILTERS.map((area) => {
            const isSelected = selectedArea === area.key;
            return (
              <button
                key={area.key}
                onClick={() => setSelectedArea(area.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-[#0f4c81] text-white shadow-xs'
                    : 'bg-surface text-fg-muted border border-border hover:bg-surface-2'
                }`}
              >
                {area.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid de Semestres y Materias */}
      <div className="space-y-10">
        {Object.entries(groupedBySemester).map(([semStr, subjects]) => {
          const semNum = Number(semStr);
          if (selectedSemester !== 'all' && selectedSemester !== semNum) return null;
          if (subjects.length === 0) return null;

          const semCredits = subjects.reduce((a, b) => a + b.credits, 0);

          return (
            <div key={semNum} className="space-y-4">
              {/* Header de Semestre */}
              <div className="flex items-center justify-between bg-surface-3/80 px-4 py-2.5 rounded-2xl border border-border/80">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-[#0f4c81] text-white font-bold text-xs flex items-center justify-center">
                    {semNum}
                  </span>
                  <h2 className="font-bold text-fg text-sm sm:text-base">
                    Semestre {semNum}
                  </h2>
                  <span className="text-xs text-fg-muted font-medium">
                    ({semCredits} créditos · {subjects.length} materias)
                  </span>
                </div>

                {simulatorMode && (
                  <button
                    onClick={() => markSemesterPassed(semNum)}
                    className="text-xs font-semibold text-[#1c8793] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Aprobar todo el semestre
                  </button>
                )}
              </div>

              {/* Cards de Materias del Semestre */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {subjects.map((subj) => {
                  const isPassed = passedSubjectCodes.includes(subj.code);
                  const hasPrereqUnmet =
                    simulatorMode &&
                    subj.prerequisites.length > 0 &&
                    !subj.prerequisites.every((code) => passedSubjectCodes.includes(code));

                  const areaMeta =
                    AREA_FILTERS.find((a) => a.key === subj.area) || AREA_FILTERS[0];

                  return (
                    <Card
                      key={subj.code}
                      onClick={() => {
                        if (simulatorMode) {
                          toggleSubjectPassed(subj.code);
                        } else {
                          setSelectedSubject(subj);
                        }
                      }}
                      className={`relative p-4 cursor-pointer transition-all duration-200 border ${
                        isPassed
                          ? 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-300 dark:border-emerald-500/30 shadow-xs'
                          : hasPrereqUnmet
                          ? 'bg-surface-2/70 border-border opacity-70'
                          : 'bg-surface hover:border-[#1c8793]/50 hover:shadow-md'
                      }`}
                    >
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${areaMeta.badgeClass}`}
                        >
                          {subj.areaLabel.split(' ')[0]}
                        </span>
                        <span className="text-[11px] font-bold text-fg-muted bg-surface-3 px-2 py-0.5 rounded-md">
                          {subj.credits} CR
                        </span>
                      </div>

                      {/* Subject Name & Code */}
                      <div className="space-y-1">
                        <h3
                          className={`font-bold text-xs sm:text-sm leading-snug ${
                            isPassed ? 'text-emerald-900 dark:text-emerald-300 line-through' : 'text-fg'
                          }`}
                        >
                          {subj.name}
                        </h3>
                        <span className="text-[10px] text-fg-subtle font-mono block">
                          Cód: {subj.code}
                        </span>
                      </div>

                      {/* Prerequisites preview */}
                      <div className="mt-3 pt-2 border-t border-border flex items-center justify-between text-[10px] text-fg-subtle">
                        {subj.prerequisites.length > 0 ? (
                          <span className="flex items-center gap-1 text-amber-600 dark:text-amber-300 font-medium">
                            <Lock className="w-3 h-3" /> {subj.prerequisites.length} Prerr.
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-fg-subtle">
                            <Unlock className="w-3 h-3" /> Sin prerr.
                          </span>
                        )}

                        {simulatorMode ? (
                          <span
                            className={`font-bold flex items-center gap-1 ${
                              isPassed ? 'text-emerald-600 dark:text-emerald-300' : 'text-fg-subtle'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {isPassed ? 'Aprobada' : 'Pendiente'}
                          </span>
                        ) : (
                          <span className="text-[#1c8793] font-semibold flex items-center gap-0.5 hover:underline">
                            Detalles <ArrowRight className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Drawer / Modal de Detalle de Materia */}
      {selectedSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-surface w-full max-w-lg rounded-3xl shadow-2xl border border-border p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Header Modal */}
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-mono font-bold text-[#1c8793] block mb-1">
                  CÓDIGO: {selectedSubject.code} · SEMESTRE {selectedSubject.semester}
                </span>
                <h3 className="text-xl font-bold text-fg leading-snug">
                  {selectedSubject.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedSubject(null)}
                className="p-1 text-fg-subtle hover:text-fg rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Badges de Créditos y Área */}
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded-xl bg-[#0f4c81] text-white text-xs font-bold">
                {selectedSubject.credits} Créditos Académicos
              </span>
              <span className="px-3 py-1 rounded-xl bg-surface-3 text-fg text-xs font-medium">
                Área: {selectedSubject.areaLabel}
              </span>
            </div>

            {/* Descripción */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-fg-subtle">
                Descripción de la Asignatura
              </h4>
              <p className="text-xs sm:text-sm text-fg-muted leading-relaxed bg-surface-2 p-3.5 rounded-2xl border border-border">
                {selectedSubject.description}
              </p>
            </div>

            {/* Temario Resumido si existe */}
            {selectedSubject.syllabusSummary && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-fg-subtle">
                  Ejes Temáticos Principales
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedSubject.syllabusSummary.map((topic, i) => (
                    <span
                      key={i}
                      className="text-xs bg-surface-3 text-fg px-2.5 py-1 rounded-lg font-medium"
                    >
                      • {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Prerrequisitos */}
            <div className="space-y-2 pt-2 border-t border-border">
              <h4 className="text-xs font-bold uppercase tracking-wider text-fg-subtle flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-amber-500" /> Prerrequisitos Obligatorios
              </h4>
              {selectedSubject.prerequisites.length > 0 ? (
                <div className="flex flex-col gap-1.5">
                  {selectedSubject.prerequisites.map((prCode) => {
                    const prSubj = getSubjectByCode(prCode);
                    return (
                      <div
                        key={prCode}
                        className="flex items-center justify-between bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-3 py-2 rounded-xl text-xs"
                      >
                        <span className="font-semibold text-amber-900 dark:text-amber-300">
                          {prSubj ? prSubj.name : `Asignatura ${prCode}`}
                        </span>
                        <span className="text-[10px] text-amber-700 dark:text-amber-300 font-mono">
                          Semestre {prSubj?.semester}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-fg-muted italic">
                  Esta materia no requiere prerrequisitos previos.
                </p>
              )}
            </div>

            {/* Materias que Desbloquea */}
            <div className="space-y-2 pt-2 border-t border-border">
              <h4 className="text-xs font-bold uppercase tracking-wider text-fg-subtle flex items-center gap-1">
                <Unlock className="w-3.5 h-3.5 text-emerald-500" /> Habilita para Cursar
              </h4>
              {selectedSubject.unlocks.length > 0 ? (
                <div className="flex flex-col gap-1.5">
                  {selectedSubject.unlocks.map((unCode) => {
                    const unSubj = getSubjectByCode(unCode);
                    return (
                      <div
                        key={unCode}
                        className="flex items-center justify-between bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 px-3 py-2 rounded-xl text-xs"
                      >
                        <span className="font-semibold text-emerald-900 dark:text-emerald-300">
                          {unSubj ? unSubj.name : `Asignatura ${unCode}`}
                        </span>
                        <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-mono">
                          Semestre {unSubj?.semester}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-fg-muted italic">
                  Asignatura terminal o sin dependencias posteriores directas.
                </p>
              )}
            </div>

            {/* Modal Actions */}
            <div className="pt-3 border-t border-border flex items-center justify-between">
              <Button
                variant={passedSubjectCodes.includes(selectedSubject.code) ? 'danger' : 'primary'}
                size="sm"
                onClick={() => {
                  toggleSubjectPassed(selectedSubject.code);
                  toast.success(
                    passedSubjectCodes.includes(selectedSubject.code)
                      ? 'Materia desmarcada'
                      : 'Materia marcada como aprobada'
                  );
                }}
              >
                {passedSubjectCodes.includes(selectedSubject.code)
                  ? 'Desmarcar Aprobada'
                  : 'Marcar como Aprobada'}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setSelectedSubject(null)}>
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
};

export default Curriculum;
