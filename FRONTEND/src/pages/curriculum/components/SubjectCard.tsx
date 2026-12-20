import { ArrowRight, CheckCircle2, Lock, Unlock } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { areaBadgeStyle } from '@/data/curriculum';
import { useCatalog } from '@/hooks/useCatalogs';
import type { Subject } from '@/types/curriculum.types';

interface SubjectCardProps {
  subject: Subject;
  /** Nombres de sus prerrequisitos, en el orden del pensum. */
  prerequisiteNames: string[];
  simulatorMode: boolean;
  isPassed: boolean;
  hasUnmetPrerequisites: boolean;
  onClick: (subject: Subject) => void;
}

/** Tarjeta de una asignatura en la malla curricular. */
export const SubjectCard: React.FC<SubjectCardProps> = ({
  subject: subj,
  prerequisiteNames,
  simulatorMode,
  isPassed,
  hasUnmetPrerequisites,
  onClick,
}) => {
  const areaColor = useCatalog('curriculum_areas').find((a) => a.key === subj.area)?.color;

  return (
    <Card
      onClick={() => onClick(subj)}
      className={`relative p-4 cursor-pointer transition-all duration-200 border ${
        isPassed
          ? 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-300 dark:border-emerald-500/30 shadow-xs'
          : hasUnmetPrerequisites
            ? 'bg-surface-2/70 border-border opacity-70'
            : 'bg-surface hover:border-ceis-primary/50 hover:shadow-md'
      }`}
    >
      {/* Top Badges */}
      <div className="flex items-center justify-between gap-1 mb-2">
        <span className="min-w-0 truncate text-[10px] font-bold px-2 py-0.5 rounded-md border" style={areaBadgeStyle(areaColor)} title={subj.areaLabel}>
          {subj.areaLabel}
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
        <span className="text-[10px] text-fg-subtle font-mono block">Cód: {subj.code}</span>
      </div>

      {/* Prerrequisitos por nombre: «2 Prerr.» no decía cuáles */}
      <div className="mt-3 pt-2 border-t border-border text-[11px] leading-snug">
        {prerequisiteNames.length > 0 ? (
          <p className="flex items-start gap-1 text-amber-700 dark:text-amber-300">
            <Lock className="mt-px w-3 h-3 shrink-0" aria-hidden />
            <span>
              <span className="font-semibold">Requiere: </span>
              {prerequisiteNames.join(', ')}
            </span>
          </p>
        ) : (
          <p className="flex items-center gap-1 text-fg-subtle">
            <Unlock className="w-3 h-3" aria-hidden /> Sin prerrequisitos
          </p>
        )}
      </div>

      <div className="mt-2 flex items-center justify-end text-[10px] text-fg-subtle">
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
          <span className="text-ceis-primary font-semibold flex items-center gap-0.5 hover:underline">
            Detalles <ArrowRight className="w-2.5 h-2.5" />
          </span>
        )}
      </div>
    </Card>
  );
};
