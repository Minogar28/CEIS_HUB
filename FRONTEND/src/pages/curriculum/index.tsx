import React, { lazy, Suspense } from 'react';
import { BookMarked, BookOpen, GraduationCap, ListChecks, RotateCcw, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CardGridState } from '@/components/ui/CardGridState';
import { EmptyState } from '@/components/ui/EmptyState';
import { TableToolbar } from '@/components/ui/TableToolbar';
import { PublicPageHeader } from '@/components/ui/PublicPageHeader';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import { Switch } from '@/components/ui/Switch';
import { ViewSwitch } from '@/components/ui/ViewSwitch';
import { useSiteSection } from '@/hooks/useSiteModules';
import { CURRICULUM_SHIFT_LABELS } from '@/types/curriculum.types';
import { useAreas } from './hooks/useAreas';
import { useCurriculum } from './hooks/useCurriculum';
import { SemesterSection } from './components/SemesterSection';
import { SubjectDetailModal } from './components/SubjectDetailModal';

// React Flow solo se descarga si se abre la malla
const CurriculumMap = lazy(() => import('./components/CurriculumMap'));

const CURRICULUM_VIEWS = ['malla', 'lista'] as const;

export const Curriculum: React.FC = () => {
  const c = useCurriculum();
  const header = useSiteSection('curriculum', 'header');
  const areas = useAreas(c.subjects);
  // Vigentes primero y, en cada grupo, el más reciente arriba
  const curriculumOptions = [...c.curricula]
    .sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent) || b.year - a.year)
    .map((v) => ({
      value: v.code,
      label: v.name,
      description: `${v.code} · ${v.year} · ${CURRICULUM_SHIFT_LABELS[v.shift] ?? 'Diurna'} · ${v.subjectsCount} materias${v.isCurrent ? '' : ' · no vigente'}`,
    }));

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

        {c.curriculum && (
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fg-muted" aria-live="polite">
            <span className="inline-flex items-center gap-1.5 font-semibold text-fg">
              <BookMarked className="h-4 w-4 text-ceis-primary" aria-hidden />
              {c.curriculum.name}
            </span>
            <span className="tabular-nums">
              {c.curriculum.code} · Creado en {c.curriculum.year} · Jornada {(CURRICULUM_SHIFT_LABELS[c.curriculum.shift] ?? 'Diurna').toLowerCase()}
            </span>
            {!c.curriculum.isCurrent && (
              <span className="text-amber-700 dark:text-amber-300">No vigente: se conserva como referencia</span>
            )}
          </p>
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

        {/* Búsqueda de materias; pensum, semestre y área van en el menú de filtros */}
        {c.curricula.length > 0 && (
          <TableToolbar
            search={{ value: c.searchTerm, onChange: c.setSearchTerm, placeholder: 'Buscar materia por nombre, código o tema…', label: 'Buscar materia' }}
            filters={[
              {
                key: 'curriculum',
                type: 'search-list',
                label: 'Pensum',
                required: true,
                value: c.activeCode ?? '',
                onChange: c.selectCurriculum,
                searchLabel: 'Buscar pensum',
                searchPlaceholder: 'Nombre, código, año o jornada',
                emptyText: 'Ningún pensum coincide con la búsqueda.',
                options: curriculumOptions,
              },
              {
                key: 'semester',
                label: 'Semestre',
                value: String(c.selectedSemester),
                onChange: (v) => c.setSelectedSemester(v === 'all' ? 'all' : Number(v)),
                options: [{ value: 'all', label: 'Todos los semestres' }, ...c.semesters.map((s) => ({ value: String(s), label: `Semestre ${s}` }))],
              },
              {
                key: 'area',
                label: 'Área de conocimiento',
                value: c.selectedArea,
                onChange: (v) => c.setSelectedArea(v),
                options: [{ value: 'all', label: 'Todas las áreas' }, ...areas.used.map((a) => ({ value: a.key, label: a.name }))],
              },
            ]}
          >
            {/* Malla o lista por semestre: iconos, como el tipo de vista de noticias y eventos */}
            <ViewSwitch views={CURRICULUM_VIEWS} value={c.view} onChange={c.setView} />
          </TableToolbar>
        )}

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
