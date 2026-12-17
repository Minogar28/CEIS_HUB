import React from 'react';
import { Plus } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { cn } from '@/helpers/utils';
import { SHIFT_LABELS, type SemesterRepresentative, type Shift } from '@/types/ceis.types';

const SEMESTERS = Array.from({ length: 10 }, (_, i) => i + 1);
const SHIFTS: Shift[] = ['day', 'night'];

export interface RepresentativesGridProps {
  representatives: SemesterRepresentative[];
  /** Con onSlotClick el tablero es editable y muestra los huecos vacíos. */
  onSlotClick?: (slot: { semester: number; shift: Shift; representative?: SemesterRepresentative }) => void;
}

/**
 * Representantes por semestre (1-10) en jornada diurna y nocturna.
 * Lo usan la página pública (solo lectura) y el panel (editable).
 */
export const RepresentativesGrid: React.FC<RepresentativesGridProps> = ({ representatives, onSlotClick }) => {
  const editable = Boolean(onSlotClick);
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {SHIFTS.map((shift) => {
        const ofShift = representatives.filter((r) => r.shift === shift);
        if (!editable && ofShift.length === 0) return null;
        return (
          <section key={shift} aria-label={SHIFT_LABELS[shift]} className="space-y-3">
            <h3 className="text-base font-semibold text-fg">{SHIFT_LABELS[shift]}</h3>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {SEMESTERS.map((semester) => {
                const reps = ofShift.filter((r) => r.semester === semester);
                if (!editable && reps.length === 0) return null;
                const slots = reps.length ? reps : [undefined];
                return slots.map((rep, i) => {
                  const content = (
                    <>
                      {rep ? (
                        <Avatar name={rep.name} src={rep.photo} size="lg" className={cn(!rep.isActive && 'opacity-40 grayscale')} />
                      ) : (
                        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-dashed border-border-strong text-fg-subtle">
                          <Plus className="h-5 w-5" />
                        </span>
                      )}
                      <span className="text-xs font-semibold text-ceis-primary dark:text-ceis-secondary tabular-nums">{semester}° semestre</span>
                      <span className="line-clamp-2 text-xs leading-snug text-fg">{rep ? rep.name : 'Sin asignar'}</span>
                      {rep && !rep.isActive && <span className="text-[11px] text-fg-muted">Inactivo</span>}
                    </>
                  );
                  const base = 'flex h-full w-full flex-col items-center gap-1.5 rounded-2xl border border-border bg-surface p-3 text-center';
                  return (
                    <li key={rep?.id ?? `${shift}-${semester}-${i}`}>
                      {editable ? (
                        <button
                          type="button"
                          onClick={() => onSlotClick?.({ semester, shift, representative: rep })}
                          className={cn(base, 'cursor-pointer transition-colors hover:border-ceis-primary/50 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ceis-primary/40')}
                          aria-label={`${rep ? 'Editar' : 'Añadir'} representante de ${semester}° semestre, ${SHIFT_LABELS[shift]}`}
                        >
                          {content}
                        </button>
                      ) : (
                        <div className={base}>{content}</div>
                      )}
                    </li>
                  );
                });
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
};

export default RepresentativesGrid;
