import React from 'react';
import { BookMarked, CalendarDays, Compass, Layers } from 'lucide-react';
import { CardGridState } from '@/components/ui/CardGridState';
import { EmptyState } from '@/components/ui/EmptyState';
import { PublicPageHeader } from '@/components/ui/PublicPageHeader';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import { TableToolbar } from '@/components/ui/TableToolbar';
import { CURRICULUM_SHIFT_LABELS } from '@/types/curriculum.types';
import { GradeSimulator } from './components/GradeSimulator';
import { SemesterTips, SubjectResources } from './components/GuideSections';
import { useStudyGuide } from './hooks/useStudyGuide';

/** Guía de estudio: recursos por asignatura, tips del semestre y simulador de notas. */
export const StudyGuide: React.FC = () => {
  const g = useStudyGuide();

  return (
    <>
      <ScrollProgressBar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <PublicPageHeader
          title="Guía de estudio"
          description="Recursos de apoyo por asignatura, tips del semestre y un simulador para proyectar tus notas de los tres cortes."
        />

        {g.curricula.length > 0 && (
          <div className="space-y-3">
            {/* Pensum y semestre van en el menú de filtros, como en el resto del sitio */}
            <TableToolbar
              search={{ value: g.search, onChange: g.setSearch, placeholder: 'Buscar asignatura o recurso', label: 'Buscar asignatura' }}
              filters={[
                {
                  key: 'curriculum',
                  type: 'search-list' as const,
                  label: 'Pensum',
                  required: true,
                  searchLabel: 'Buscar pensum',
                  searchPlaceholder: 'Nombre, código, año o jornada',
                  emptyText: 'Ningún pensum coincide con la búsqueda.',
                  options: g.curriculumOptions,
                  value: g.curriculum?.code ?? '',
                  onChange: g.selectCurriculum,
                },
                ...(g.semesters.length > 0
                  ? [
                      {
                        key: 'semester',
                        label: 'Semestre',
                        required: true,
                        options: g.semesterOptions,
                        value: String(g.semester ?? ''),
                        onChange: (v: string) => g.setSemester(Number(v)),
                      },
                    ]
                  : []),
              ]}
            />

            {g.curriculum && (
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fg-muted" aria-live="polite">
                <span className="inline-flex items-center gap-1.5 font-semibold text-fg">
                  <BookMarked className="h-4 w-4 text-ceis-primary" aria-hidden />
                  {g.curriculum.name}
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Layers className="h-4 w-4" aria-hidden />
                  {g.curriculum.code} · Creado en {g.curriculum.year} · Jornada {(CURRICULUM_SHIFT_LABELS[g.curriculum.shift] ?? 'Diurna').toLowerCase()}
                  {g.curriculum.isCurrent && ' · vigente'}
                </span>
                {g.semester !== null && (
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4" aria-hidden />
                    Semestre {g.semester} · {g.subjects.length} {g.subjects.length === 1 ? 'asignatura' : 'asignaturas'}
                  </span>
                )}
              </p>
            )}
          </div>
        )}

        <CardGridState isLoading={g.isLoading} error={g.error} onRetry={g.reload}>
          {g.curricula.length === 0 ? (
            <EmptyState
              icon={<Compass className="h-6 w-6" />}
              title="Aún no hay pensum publicado"
              description="La administración del programa lo publicará pronto."
            />
          ) : g.semester === null || !g.curriculum ? (
            <EmptyState icon={<Compass className="h-6 w-6" />} title="Sin asignaturas" description="Este pensum no tiene asignaturas cargadas." />
          ) : (
            <div className="space-y-12">
              <SemesterTips tips={g.tips} semester={g.semester} />
              <SubjectResources subjects={g.subjects} semester={g.semester} visibleCodes={g.visibleCodes} />
              <GradeSimulator key={g.curriculum.code} subjects={g.subjects} visibleCodes={g.visibleCodes} storageCode={g.curriculum.code} />
            </div>
          )}
        </CardGridState>
      </div>
    </>
  );
};

export default StudyGuide;
