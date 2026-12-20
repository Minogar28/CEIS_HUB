import { CheckCircle2 } from 'lucide-react';
import type { Subject } from '@/types/curriculum.types';
import { SubjectCard } from './SubjectCard';

interface SemesterSectionProps {
  semester: number;
  subjects: Subject[];
  /** Todo el pensum: los prerrequisitos pueden no estar entre las materias filtradas. */
  allSubjects: Subject[];
  simulatorMode: boolean;
  isPassed: (code: string) => boolean;
  hasUnmetPrerequisites: (subject: Subject) => boolean;
  onSubjectClick: (subject: Subject) => void;
  onMarkSemesterPassed: (semester: number) => void;
}

/** Sección de un semestre: encabezado con créditos + grid de materias. */
export const SemesterSection: React.FC<SemesterSectionProps> = ({
  semester,
  subjects,
  allSubjects,
  simulatorMode,
  isPassed,
  hasUnmetPrerequisites,
  onSubjectClick,
  onMarkSemesterPassed,
}) => {
  const semCredits = subjects.reduce((a, b) => a + b.credits, 0);
  const nameOf = (code: string) => allSubjects.find((s) => s.code === code)?.name ?? code;

  return (
    <div className="space-y-4">
      {/* Header de Semestre */}
      <div className="flex items-center justify-between bg-surface-3/80 px-4 py-2.5 rounded-2xl border border-border/80">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-ceis-dark text-white font-bold text-xs flex items-center justify-center">
            {semester}
          </span>
          <h2 className="font-bold text-fg text-sm sm:text-base">Semestre {semester}</h2>
          <span className="text-xs text-fg-muted font-medium">
            ({semCredits} créditos · {subjects.length} materias)
          </span>
        </div>

        {simulatorMode && (
          <button
            onClick={() => onMarkSemesterPassed(semester)}
            className="text-xs font-semibold text-ceis-primary hover:underline flex items-center gap-1 cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> Aprobar todo el semestre
          </button>
        )}
      </div>

      {/* Cards de Materias del Semestre */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {subjects.map((subj) => (
          <SubjectCard
            key={subj.code}
            subject={subj}
            prerequisiteNames={subj.prerequisites.map(nameOf)}
            simulatorMode={simulatorMode}
            isPassed={isPassed(subj.code)}
            hasUnmetPrerequisites={hasUnmetPrerequisites(subj)}
            onClick={onSubjectClick}
          />
        ))}
      </div>
    </div>
  );
};
