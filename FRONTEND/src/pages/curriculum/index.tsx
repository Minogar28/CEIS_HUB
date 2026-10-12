import React from 'react';
import { BookOpen, GraduationCap, RotateCcw, Search, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import { AREA_FILTERS, TOTAL_PROGRAM_CREDITS } from '@/mocks/curriculumData';
import { useCurriculum } from './hooks/useCurriculum';
import { SEMESTERS } from './helpers/curriculum';
import { SemesterSection } from './components/SemesterSection';
import { SubjectDetailModal } from './components/SubjectDetailModal';

export const Curriculum: React.FC = () => {
  const {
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
    approvedCredits,
    progressPercentage,
    groupedBySemester,
    isPassed,
    hasUnmetPrerequisites,
    onSubjectClick,
    toggleFromModal,
    markSemesterPassed,
    resetSimulator,
  } = useCurriculum();

  return (
    <>
      <ScrollProgressBar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ceis-primary/10 text-ceis-primary text-xs font-semibold">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Malla Curricular Oficial · Universidad de Cartagena</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-fg tracking-tight">
              Pensum Interactivo de Ingeniería de Sistemas
            </h1>
            <p className="text-fg-muted text-sm sm:text-base max-w-2xl">
              Explora las 52 asignaturas divididas en 10 semestres, consulta prerrequisitos y simula
              tu avance en la carrera.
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
                simulatorMode ? 'bg-ceis-primary justify-end' : 'bg-border-strong justify-start'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-surface shadow-md" />
            </button>
          </div>
        </div>

        {/* Barra de Progreso del Simulador (si está activo) */}
        {simulatorMode && (
          <Card className="bg-gradient-to-r from-ceis-dark to-ceis-primary text-white p-6 rounded-3xl shadow-xl border-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-6 h-6 text-amber-300" />
                  <h3 className="font-bold text-lg">Tu Avance en el Programa</h3>
                </div>
                <p className="text-xs text-slate-200 mt-0.5">
                  Haz clic en las materias para marcarlas como aprobadas y ver tus créditos
                  acumulados
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="text-2xl font-black text-amber-300">{approvedCredits}</span>
                  <span className="text-xs text-slate-200"> / {TOTAL_PROGRAM_CREDITS} créditos</span>
                  <span className="block text-xs font-bold text-teal-200">
                    {progressPercentage}% completado
                  </span>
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
                className="w-full rounded-2xl bg-surface border border-border pl-10 pr-4 py-2.5 text-sm text-fg focus:outline-none focus:ring-4 focus:ring-ceis-primary/15 focus:border-ceis-primary"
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
                    ? 'bg-ceis-primary text-white shadow-xs'
                    : 'bg-surface text-fg-muted border border-border'
                }`}
              >
                Todos (1-10)
              </button>
              {SEMESTERS.map((sem) => (
                <button
                  key={sem}
                  onClick={() => setSelectedSemester(sem)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    selectedSemester === sem
                      ? 'bg-ceis-primary text-white shadow-xs'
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
                      ? 'bg-ceis-dark text-white shadow-xs'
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

            return (
              <SemesterSection
                key={semNum}
                semester={semNum}
                subjects={subjects}
                simulatorMode={simulatorMode}
                isPassed={isPassed}
                hasUnmetPrerequisites={hasUnmetPrerequisites}
                onSubjectClick={onSubjectClick}
                onMarkSemesterPassed={markSemesterPassed}
              />
            );
          })}
        </div>

        {/* Modal de Detalle de Materia */}
        {selectedSubject && (
          <SubjectDetailModal
            subject={selectedSubject}
            isPassed={isPassed(selectedSubject.code)}
            onTogglePassed={toggleFromModal}
            onClose={() => setSelectedSubject(null)}
          />
        )}
      </div>
    </>
  );
};

export default Curriculum;
