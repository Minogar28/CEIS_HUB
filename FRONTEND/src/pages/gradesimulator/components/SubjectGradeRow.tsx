import React from 'react';
import { X } from 'lucide-react';
import { IconButton } from '@/components/ui/IconButton';
import { cn } from '@/helpers/utils';
import {
  GRADE_MAX,
  PASSING_GRADE,
  WEIGHTS,
  contributions,
  formatGrade,
  type GradeEntry,
  type GradeField,
  type SimulationStatus,
  type SubjectSimulation,
} from '../helpers/grades';
import { GradeInput } from './GradeInputs';

export const CUTS: { field: GradeField; label: string; weight: number }[] = [
  { field: 'c1', label: 'Corte 1', weight: WEIGHTS.c1 },
  { field: 'c2', label: 'Corte 2', weight: WEIGHTS.c2 },
  { field: 'c3', label: 'Corte 3', weight: WEIGHTS.c3 },
];

export const pct = (w: number) => `${Math.round(w * 100)} %`;

type Tone = 'neutral' | 'good' | 'warn' | 'bad';

const TONE_CLASS: Record<Tone, string> = {
  neutral: 'bg-surface-3 text-fg-muted',
  good: 'bg-ceis-dark/10 text-ceis-dark dark:bg-ceis-accent/15 dark:text-[#a9c4ff]',
  warn: 'bg-amber-500/12 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200',
  bad: 'bg-rose-500/10 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300',
};

const DOT_CLASS: Record<Tone, string> = {
  neutral: 'bg-fg-subtle',
  good: 'bg-ceis-dark dark:bg-ceis-accent',
  warn: 'bg-amber-500',
  bad: 'bg-rose-500',
};

export const STATUS_META: Record<SimulationStatus, { label: string; tone: Tone }> = {
  pendiente: { label: 'Faltan cortes', tone: 'neutral' },
  asegurada: { label: 'Asegurada', tone: 'good' },
  alcanzable: { label: 'Alcanzable', tone: 'good' },
  exigente: { label: 'Exigente', tone: 'warn' },
  imposible: { label: 'Fuera de alcance', tone: 'bad' },
  cumplida: { label: 'Meta cumplida', tone: 'good' },
  'bajo-meta': { label: 'Bajo la meta', tone: 'warn' },
  reprobada: { label: 'Reprobada', tone: 'bad' },
};

export const StatusPill: React.FC<{ status: SimulationStatus; className?: string }> = ({ status, className }) => {
  const meta = STATUS_META[status];
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap', TONE_CLASS[meta.tone], className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', DOT_CLASS[meta.tone])} aria-hidden />
      {meta.label}
    </span>
  );
};

const at = (grade: number) => `${(grade / GRADE_MAX) * 100}%`;

/**
 * Barra de 0 a 5: lo que ya aporta cada corte, lo que falta del corte 3 (rayado) y dos marcas,
 * la nota mínima para aprobar y la meta. Es decorativa: el resultado se dice en texto al lado.
 */
const GradeTrack: React.FC<{ entry: GradeEntry | undefined; sim: SubjectSimulation; target: number }> = ({ entry, sim, target }) => {
  const parts = contributions(entry);
  const earned = parts.c1 + parts.c2 + parts.c3;
  const missing = sim.needed !== null ? Math.min(GRADE_MAX - earned, sim.needed * WEIGHTS.c3) : 0;
  const failing = sim.status === 'reprobada' || sim.status === 'imposible';
  return (
    <div className="relative pt-1" aria-hidden>
      <div className="flex h-1.5 overflow-hidden rounded-full bg-surface-3">
        {CUTS.map((c, i) => (
          <span
            key={c.field}
            className={cn(
              'h-full transition-[width] duration-300 ease-out motion-reduce:transition-none',
              failing ? 'bg-rose-500' : 'bg-ceis-dark dark:bg-ceis-accent',
              i === 1 && 'opacity-80',
              i === 2 && 'opacity-60'
            )}
            style={{ width: at(parts[c.field]) }}
          />
        ))}
        {missing > 0 && (
          <span
            className={cn(
              'h-full transition-[width] duration-300 ease-out motion-reduce:transition-none',
              sim.status === 'imposible' ? 'text-rose-400' : sim.status === 'exigente' ? 'text-amber-500' : 'text-ceis-dark/45 dark:text-ceis-accent/55'
            )}
            style={{ width: at(missing), backgroundImage: 'repeating-linear-gradient(135deg, currentColor 0 3px, transparent 3px 6px)' }}
          />
        )}
      </div>
      <span className="absolute top-0 h-3.5 w-px bg-fg-subtle" style={{ left: at(PASSING_GRADE) }} />
      <span className="absolute top-0 h-3.5 w-0.5 -translate-x-1/2 rounded-full bg-fg" style={{ left: at(target) }} />
    </div>
  );
};

export interface SubjectGradeRowProps {
  sim: SubjectSimulation;
  entry: GradeEntry | undefined;
  target: number;
  onChange: (field: GradeField, value: number | undefined) => void;
  /** Quita la materia del simulador (y sus notas). */
  onRemove: () => void;
}

/** Una asignatura: nombre y barra, los tres cortes y el resultado (nota necesaria o definitiva). */
export const SubjectGradeRow: React.FC<SubjectGradeRowProps> = ({ sim, entry, target, onChange, onRemove }) => {
  const { subject } = sim;
  const headingId = `simulador-${subject.code}`;
  return (
    <li
      aria-labelledby={headingId}
      className="grid gap-x-6 gap-y-4 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-border-strong sm:p-5 lg:grid-cols-[minmax(0,1fr)_auto_10rem] lg:items-center"
    >
      <div className="min-w-0 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 id={headingId} className="font-semibold leading-snug text-fg text-pretty">
              {subject.name}
            </h3>
            <p className="mt-0.5 text-xs tabular-nums text-fg-muted">
              {subject.code} · Semestre {subject.semester} · {subject.credits} {subject.credits === 1 ? 'crédito' : 'créditos'}
            </p>
          </div>
          <div className="-mr-2 -mt-1.5 flex shrink-0 items-center gap-1">
            <StatusPill status={sim.status} className="lg:hidden" />
            <IconButton label={`Quitar ${subject.name} del simulador`} title="Quitar del simulador" onClick={onRemove} className="text-fg-subtle">
              <X className="h-4 w-4" aria-hidden />
            </IconButton>
          </div>
        </div>
        <GradeTrack entry={entry} sim={sim} target={target} />
      </div>

      <div className="grid grid-cols-3 gap-2 lg:w-[16.5rem]">
        {CUTS.map((c) => {
          const suggested = c.field === 'c3' && sim.needed !== null;
          return (
            <label key={c.field} className="space-y-1">
              <span className="block text-center text-[11px] font-medium text-fg-muted">
                {c.label} <span className="tabular-nums text-fg-subtle">· {pct(c.weight)}</span>
              </span>
              <GradeInput
                value={entry?.[c.field]}
                onChange={(v) => onChange(c.field, v)}
                label={`${c.label} de ${subject.name}`}
                // En el corte 3 se sugiere lo que hace falta para la meta
                placeholder={suggested ? formatGrade(sim.needed!) : '—'}
                className={cn(suggested && 'border-dashed placeholder:text-ceis-dark/70 dark:placeholder:text-ceis-accent/80')}
              />
            </label>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border pt-3 lg:flex-col lg:items-end lg:border-0 lg:pt-0" aria-live="polite">
        {sim.final !== null ? (
          <p className="flex items-baseline gap-2 lg:flex-col lg:items-end lg:gap-0">
            <span className={cn('text-2xl font-bold tabular-nums tracking-tight', sim.status === 'reprobada' ? 'text-rose-600 dark:text-rose-300' : 'text-fg')}>
              {formatGrade(sim.final)}
            </span>
            <span className="text-xs text-fg-muted">definitiva</span>
          </p>
        ) : sim.needed !== null ? (
          <p className="flex items-baseline gap-2 lg:flex-col lg:items-end lg:gap-0">
            <span
              className={cn(
                'text-2xl font-bold tabular-nums tracking-tight',
                sim.status === 'imposible' ? 'text-rose-600 dark:text-rose-300' : 'text-ceis-dark dark:text-[#a9c4ff]'
              )}
            >
              {formatGrade(sim.needed)}
            </span>
            <span className="text-xs text-fg-muted">{sim.status === 'imposible' ? 'necesitarías en el corte 3' : 'necesitas en el corte 3'}</span>
          </p>
        ) : (
          <p className="text-xs text-fg-subtle">Escribe los cortes 1 y 2</p>
        )}
        <StatusPill status={sim.status} className="hidden lg:inline-flex" />
      </div>
    </li>
  );
};
