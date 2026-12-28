import React, { useId, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import ChromaGrid from '@/components/reactbits/ChromaGrid/ChromaGrid';
import { FilterChip } from '@/components/ui/FilterChip';
import { initials, mediaUrl } from '@/helpers/media';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { SEMESTERS, SHIFT_LABELS, type SemesterRepresentative } from '@/types/ceis.types';

/** Color del foco de luz de cada jornada: el verde y el azul del escudo. */
const SHIFT_STYLE = {
  day: { Icon: Sun, accent: '#32c5af' },
  night: { Icon: Moon, accent: '#4677ea' },
};

/** Teclas del patrón de pestañas → posición de destino. */
const MOVES: Record<string, (index: number) => number> = {
  ArrowRight: (i) => (i + 1) % SEMESTERS.length,
  ArrowLeft: (i) => (i - 1 + SEMESTERS.length) % SEMESTERS.length,
  Home: () => 0,
  End: () => SEMESTERS.length - 1,
};

/**
 * Representantes del periodo vigente: una pestaña por semestre y sus retratos en el ChromaGrid de
 * React Bits. Con sesión abre en el semestre de la persona; si no, en el primero que tenga.
 */
export const SemesterRepresentatives: React.FC<{ representatives: SemesterRepresentative[] }> = ({ representatives }) => {
  const id = useId();
  const { user } = useAuth();
  const { resolvedTheme } = useTheme();
  const [chosen, setChosen] = useState<number | null>(null);

  const has = (semester?: number | null) => representatives.some((rep) => rep.semester === semester);
  const selected = chosen ?? (has(user?.semester) ? user?.semester : undefined) ?? SEMESTERS.find(has) ?? 1;
  const people = representatives.filter((rep) => rep.semester === selected);

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>, index: number) => {
    const move = MOVES[event.key];
    if (!move) return;
    event.preventDefault();
    const next = move(index);
    setChosen(SEMESTERS[next]);
    event.currentTarget.closest('[role="tablist"]')?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Semestre" className="grid grid-cols-5 gap-2 sm:flex sm:flex-wrap">
        {SEMESTERS.map((semester, i) => (
          <FilterChip
            key={semester}
            role="tab"
            id={`${id}-tab-${semester}`}
            aria-controls={`${id}-panel`}
            aria-selected={semester === selected}
            tabIndex={semester === selected ? 0 : -1}
            selected={semester === selected}
            onClick={() => setChosen(semester)}
            onKeyDown={(event) => onKeyDown(event, i)}
            className="min-h-10 px-3 text-sm tabular-nums"
          >
            {semester}°<span className="sr-only sm:not-sr-only"> semestre</span>
          </FilterChip>
        ))}
      </div>

      <div
        key={selected}
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${selected}`}
        tabIndex={0}
        className="mt-6 rounded-2xl animate-fade-in focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ceis-primary"
      >
        {people.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border-strong px-6 py-12 text-center text-sm text-fg-muted">
            {selected}° semestre aún no tiene representantes en el periodo vigente.
          </p>
        ) : (
          <ChromaGrid
            theme={resolvedTheme}
            columns={4}
            minCardWidth={136}
            gap={16}
            radius={300}
            cardRadius={16}
            glow={0.35}
            aspectRatio="1 / 1"
            items={people.map((rep) => {
              const { Icon, accent } = SHIFT_STYLE[rep.shift];
              return {
                key: rep.id,
                image: mediaUrl(rep.photo),
                placeholder: <span className="text-4xl font-bold">{initials(rep.name)}</span>,
                accent,
                content: (
                  <>
                    <h3 className="text-sm font-semibold leading-snug text-fg break-words sm:text-base">{rep.name}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-fg-muted sm:text-sm">
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden /> {SHIFT_LABELS[rep.shift]}
                    </p>
                  </>
                ),
              };
            })}
          />
        )}
      </div>
    </div>
  );
};

export default SemesterRepresentatives;
