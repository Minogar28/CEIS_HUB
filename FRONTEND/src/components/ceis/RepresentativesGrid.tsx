import React from 'react';
import { Avatar } from '@/components/ui/Avatar';
import { SEMESTERS, SHIFT_LABELS, type SemesterRepresentative, type Shift } from '@/types/ceis.types';

const SHIFTS: Shift[] = ['day', 'night'];

/** Representantes por semestre (1-10) en jornada diurna y nocturna, para la página pública. */
export const RepresentativesGrid: React.FC<{ representatives: SemesterRepresentative[] }> = ({ representatives }) => (
  <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
    {SHIFTS.map((shift) => {
      const ofShift = representatives.filter((r) => r.shift === shift);
      if (ofShift.length === 0) return null;
      return (
        <section key={shift} aria-label={SHIFT_LABELS[shift]} className="space-y-3">
          <h3 className="text-base font-semibold text-fg">{SHIFT_LABELS[shift]}</h3>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {SEMESTERS.flatMap((semester) => ofShift.filter((r) => r.semester === semester)).map((rep) => (
              <li key={rep.id} className="flex flex-col items-center gap-1.5 rounded-2xl border border-border bg-surface p-3 text-center">
                <Avatar name={rep.name} src={rep.photo} size="lg" />
                <span className="text-xs font-semibold text-ceis-primary dark:text-ceis-secondary tabular-nums">{rep.semester}° semestre</span>
                <span className="line-clamp-2 text-xs leading-snug text-fg">{rep.name}</span>
              </li>
            ))}
          </ul>
        </section>
      );
    })}
  </div>
);

export default RepresentativesGrid;
