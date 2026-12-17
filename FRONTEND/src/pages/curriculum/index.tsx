import React from 'react';
import { BookOpen, GraduationCap, ListChecks, RotateCcw, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CardGridState } from '@/components/ui/CardGridState';
import { EmptyState } from '@/components/ui/EmptyState';
import { PublicPageHeader } from '@/components/ui/PublicPageHeader';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import { Switch } from '@/components/ui/Switch';
import { AREA_FILTERS } from '@/data/curriculum';
import { cn } from '@/helpers/utils';
import { useCurriculum } from './hooks/useCurriculum';
import { SemesterSection } from './components/SemesterSection';
import { SubjectDetailModal } from './components/SubjectDetailModal';

const chip = (active: boolean) =>
  cn(
    'px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ceis-primary/40',
    active ? 'bg-ceis-primary text-white' : 'bg-surface text-fg-muted border border-border hover:bg-surface-2 hover:text-fg'
  );

export const Curriculum: React.FC = () => {
  const c = useCurriculum();
  const currentVersions = c.curricula.filter((v) => v.isCurrent);
  const previousVersions = c.curricula.filter((v) => !v.isCurrent);

  return (
    <>
      <ScrollProgressBar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <PublicPageHeader
          title="Pensum interactivo de Ingeniería de Sistemas"
          description={
            c.curriculum
              ? `${c.curriculum.name}: ${c.subjects.length} asignaturas en ${c.semesters.length} semestres y ${c.programCredits} créditos. Consulta prerrequisitos y simula tu avance.`
              : 'Consulta las asignaturas por semestre, sus prerrequisitos y simula tu avance en la carrera.'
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

        {/* Versiones del pensum */}
        {c.curricula.length > 1 && (
          <nav aria-label="Versión del pensum" className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {currentVersions.map((v) => (
                <button key={v.id} type="button" onClick={() => c.selectCurriculum(v.code)} className={chip(v.code === c.activeCode)} aria-pressed={v.code === c.activeCode}>
                  {v.name} <span className="opacity-75 tabular-nums">· {v.year}</span>
                </button>
              ))}
              {previousVersions.length > 0 && (
                <>
                  <span className="mx-1 text-xs text-fg-subtle">Anteriores</span>
                  {previousVersions.map((v) => (
                    <button key={v.id} type="button" onClick={() => c.selectCurriculum(v.code)} className={chip(v.code === c.activeCode)} aria-pressed={v.code === c.activeCode}>
                      {v.name} <span className="opacity-75 tabular-nums">· {v.year}</span>
                    </button>
                  ))}
                </>
              )}
            </div>
            {c.curriculum && !c.curriculum.isCurrent && (
              <p className="text-xs text-amber-700 dark:text-amber-300">Esta versión ya no está vigente; se conserva como referencia.</p>
            )}
          </nav>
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
              <button type="button" onClick={() => c.setSelectedSemester('all')} className={chip(c.selectedSemester === 'all')}>
                Todos
              </button>
              {c.semesters.map((sem) => (
                <button key={sem} type="button" onClick={() => c.setSelectedSemester(sem)} className={chip(c.selectedSemester === sem)} aria-label={`Semestre ${sem}`}>
                  S{sem}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none" role="group" aria-label="Área de conocimiento">
            {AREA_FILTERS.map((area) => (
              <button key={area.key} type="button" onClick={() => c.setSelectedArea(area.key)} className={chip(c.selectedArea === area.key)}>
                {area.label}
              </button>
            ))}
          </div>
        </div>

        <CardGridState isLoading={c.isLoading} error={c.error} onRetry={c.reload}>
          {c.curricula.length === 0 ? (
            <EmptyState icon={<BookOpen className="h-6 w-6" />} title="Aún no hay pensum publicado" description="La administración del programa lo publicará pronto." />
          ) : c.filteredCount === 0 ? (
            <EmptyState icon={<Search className="h-6 w-6" />} title="Ninguna materia coincide" description="Prueba con otro semestre, área o término de búsqueda." />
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
