import React from 'react';
import { Compass } from 'lucide-react';
import { CardGridState } from '@/components/ui/CardGridState';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterChip } from '@/components/ui/FilterChip';
import { PublicPageHeader } from '@/components/ui/PublicPageHeader';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import { CurriculumPicker } from '@/pages/curriculum/components/CurriculumPicker';
import { GradeSimulator } from './components/GradeSimulator';
import { SemesterTips, SubjectResources } from './components/GuideSections';
import { useStudyGuide } from './hooks/useStudyGuide';

/** Guía de estudio: recursos de apoyo por asignatura y simulador de notas por semestre. */
export const StudyGuide: React.FC = () => {
  const g = useStudyGuide();

  return (
    <>
      <ScrollProgressBar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <PublicPageHeader
          title="Guía de estudio"
          description="Recursos de apoyo por asignatura, tips del semestre y un simulador para proyectar tus notas del corte 3."
        />

        {g.curricula.length > 0 && (
          <CurriculumPicker curricula={g.curricula} activeCode={g.activeCode} onSelect={g.selectCurriculum} />
        )}

        {g.semesters.length > 1 && (
          <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none" role="group" aria-label="Semestre">
            {g.semesters.map((sem) => (
              <FilterChip key={sem} selected={g.semester === sem} onClick={() => g.setSemester(sem)}>
                Semestre {sem}
              </FilterChip>
            ))}
          </div>
        )}

        <CardGridState isLoading={g.isLoading} error={g.error} onRetry={g.reload}>
          {g.curricula.length === 0 ? (
            <EmptyState
              icon={<Compass className="h-6 w-6" />}
              title="Aún no hay pensum publicado"
              description="La administración del programa lo publicará pronto."
            />
          ) : g.semester === null ? (
            <EmptyState icon={<Compass className="h-6 w-6" />} title="Sin asignaturas" description="Este pensum no tiene asignaturas cargadas." />
          ) : (
            <div className="space-y-12">
              <SemesterTips tips={g.tips} semester={g.semester} />
              <SubjectResources subjects={g.subjects} semester={g.semester} />
              {g.activeCode && <GradeSimulator key={g.activeCode} subjects={g.subjects} storageCode={g.activeCode} />}
            </div>
          )}
        </CardGridState>
      </div>
    </>
  );
};

export default StudyGuide;
