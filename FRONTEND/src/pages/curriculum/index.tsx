import React, { lazy, Suspense } from 'react';
import { BookOpen, GraduationCap, ListChecks, RotateCcw, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CardGridState } from '@/components/ui/CardGridState';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterChip } from '@/components/ui/FilterChip';
import { PublicPageHeader } from '@/components/ui/PublicPageHeader';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import { Switch } from '@/components/ui/Switch';
import { useSiteSection } from '@/hooks/useSiteModules';
import { useAreas } from './hooks/useAreas';
import { useCurriculum } from './hooks/useCurriculum';
import { CurriculumPicker } from './components/CurriculumPicker';
import { SemesterSection } from './components/SemesterSection';
import { SubjectDetailModal } from './components/SubjectDetailModal';

// React Flow solo se descarga si se abre la malla
const CurriculumMap = lazy(() => import('./components/CurriculumMap'));

export const Curriculum: React.FC = () => {
  const c = useCurriculum();
  const header = useSiteSection('curriculum', 'header');
  const areas = useAreas(c.subjects);

  return (
    <>
      <ScrollProgressBar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <PublicPageHeader
          title={header?.title}
          description={
            c.curriculum
              ? `${c.curriculum.name}: ${c.subjects.length} asignaturas en ${c.semesters.length} semestres y ${c.programCredits} créditos. Consulta prerrequisitos y simula tu avance.`
              : header?.subtitle
          }
          actions={
            <div className="glass flex items-center gap-3 rounded-2xl px-4 py-3">
              <ListChecks className="h-4 w-4 shrink-0 text-ceis-primary" />
              <Switch
                checked={c.simulatorMode}
                onChange={c.setSimulatorMode}
                label="Simulador de progreso"
                description="Marca las materias aprobadas"
              />
            </div>
          }
        />

        {/* Versiones del pensum: se busca entre todas y la malla de abajo es la de la elegida */}
        {c.curricula.length > 0 && (
          <div className="space-y-2">
            <CurriculumPicker curricula={c.curricula} activeCode={c.activeCode} onSelect={c.selectCurriculum} />
            {c.curriculum && !c.curriculum.isCurrent && (
              <p className="text-xs text-amber-700 dark:text-amber-300">Esta versión ya no está vigente; se conserva como referencia.</p>
            )}
          </div>
        )}

        {c.simulatorMode && (
          <section aria-label="Tu avance" className="rounded-2xl bg-ceis-dark p-6 text-white shadow-[0_20px_48px_-24px_rgb(15_76_129/0.7)]">
            <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                  <GraduationCap className="h-5 w-5 text-ceis-secondary" /> Tu avance en el programa
                </h2>
                <p className="mt-0.5 text-sm text-white/75">Toca una materia para marcarla como aprobada.</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="text-2xl font-bold tabular-nums">{c.approvedCredits}</span>
                  <span className="text-sm text-white/75 tabular-nums"> / {c.programCredits} créditos</span>
                  <span className="block text-xs font-semibold text-ceis-secondary tabular-nums">{c.progressPercentage}% completado</span>
                </div>
                <Button variant="ghost" size="sm" onClick={c.resetSimulator} className="p-2 text-white/80 hover:bg-white/10 hover:text-white" title="Reiniciar simulador">
                  <RotateCcw className="h-4 w-4" />
                  <span className="sr-only">Reiniciar simulador</span>
                </Button>
              </div>
            </div>
            <div
              className="h-2.5 w-full overflow-hidden rounded-full bg-white/15"
              role="progressbar"
              aria-valuenow={c.progressPercentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Créditos aprobados"
            >
              <div className="h-full rounded-full bg-ceis-secondary transition-[width] duration-500 ease-out" style={{ width: `${c.progressPercentage}%` }} />
            </div>
          </section>
        )}

        {/* Filtros */}
        <div className="space-y-4">
          <div className="flex items-center gap-1" role="group" aria-label="Vista">
            <FilterChip selected={c.view === 'malla'} onClick={() => c.setView('malla')}>
              Malla
            </FilterChip>
            <FilterChip selected={c.view === 'lista'} onClick={() => c.setView('lista')}>
              Lista por semestre
            </FilterChip>
          </div>
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
              <input
                type="text"
                aria-label="Buscar materia"
                placeholder="Buscar materia por nombre, código o tema…"
                value={c.searchTerm}
                onChange={(e) => c.setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-10 text-sm text-fg placeholder:text-fg-subtle focus:border-ceis-primary focus:outline-none focus:ring-4 focus:ring-ceis-primary/15"
              />
              {c.searchTerm && (
                <button
                  type="button"
                  aria-label="Limpiar búsqueda"
                  onClick={() => c.setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-fg-subtle hover:text-fg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex w-full items-center gap-1 overflow-x-auto pb-1 scrollbar-none sm:w-auto" role="group" aria-label="Semestre">
              <FilterChip selected={c.selectedSemester === 'all'} onClick={() => c.setSelectedSemester('all')}>
                Todos
              </FilterChip>
              {c.semesters.map((sem) => (
                <FilterChip key={sem} selected={c.selectedSemester === sem} onClick={() => c.setSelectedSemester(sem)}>
                  S{sem}
                  <span className="sr-only">: semestre {sem}</span>
                </FilterChip>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none" role="group" aria-label="Área de conocimiento">
            <FilterChip selected={c.selectedArea === 'all'} onClick={() => c.setSelectedArea('all')}>
              Todas las áreas
            </FilterChip>
            {areas.used.map((area) => (
              <FilterChip key={area.key} selected={c.selectedArea === area.key} onClick={() => c.setSelectedArea(area.key)}>
                <span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ backgroundColor: area.color }} aria-hidden />
                {area.name}
              </FilterChip>
            ))}
          </div>
        </div>

        <CardGridState isLoading={c.isLoading} error={c.error} onRetry={c.reload}>
          {c.curricula.length === 0 ? (
            <EmptyState icon={<BookOpen className="h-6 w-6" />} title="Aún no hay pensum publicado" description="La administración del programa lo publicará pronto." />
          ) : c.filteredCount === 0 ? (
            <EmptyState icon={<Search className="h-6 w-6" />} title="Ninguna materia coincide" description="Prueba con otro semestre, área o término de búsqueda." />
          ) : c.view === 'malla' && c.curriculum ? (
            <Suspense fallback={<div className="h-[min(78vh,760px)] min-h-[480px] animate-pulse rounded-2xl bg-surface-3" />}>
              <CurriculumMap
                curriculum={c.curriculum}
                subjects={c.subjects}
                matches={c.matchingCodes}
                simulatorMode={c.simulatorMode}
                passedCodes={c.passedSubjectCodes}
                hasUnmetPrerequisites={c.hasUnmetPrerequisites}
                onSubjectClick={c.onSubjectClick}
                onMarkSemesterPassed={c.onMarkSemesterPassed}
              />
            </Suspense>
          ) : (
            <div className="space-y-10">
              {c.groupedBySemester.map(([semester, subjects]) => (
                <SemesterSection
                  key={semester}
                  semester={semester}
                  subjects={subjects}
                  simulatorMode={c.simulatorMode}
                  isPassed={c.isPassed}
                  hasUnmetPrerequisites={c.hasUnmetPrerequisites}
                  onSubjectClick={c.onSubjectClick}
                  onMarkSemesterPassed={c.markSemesterPassed}
                />
              ))}
            </div>
          )}
        </CardGridState>

        {c.selectedSubject && (
          <SubjectDetailModal
            subject={c.selectedSubject}
            allSubjects={c.subjects}
            isPassed={c.isPassed(c.selectedSubject.code)}
            onTogglePassed={c.toggleFromModal}
            onClose={() => c.setSelectedSubject(null)}
          />
        )}
      </div>
    </>
  );
};

export default Curriculum;
