import React from 'react';
import { cn } from '@/helpers/utils';
import { formatGrade, type SimulationSummary } from '../helpers/grades';
import { TargetControl } from './GradeInputs';

interface SimulatorSummaryProps {
  summary: SimulationSummary;
  target: number;
  onTargetChange: (value: number) => void;
}

const Tile: React.FC<{ label: React.ReactNode; hint: string; children: React.ReactNode; className?: string }> = ({ label, hint, children, className }) => (
  <div className={cn('flex flex-col justify-between gap-3 bg-surface p-4 sm:p-5', className)}>
    <div className="text-xs font-semibold uppercase tracking-wide text-fg-muted">{label}</div>
    <div>{children}</div>
    <p className="text-xs text-fg-subtle">{hint}</p>
  </div>
);

const Figure: React.FC<{ value: number | null }> = ({ value }) => (
  <span className={cn('text-3xl font-bold tabular-nums tracking-tight', value === null ? 'text-fg-subtle' : 'text-fg')}>
    {value === null ? '—' : formatGrade(value)}
  </span>
);

/** Franja de resumen de las materias elegidas: meta editable, promedios y cuántas materias llevan notas. */
export const SimulatorSummary: React.FC<SimulatorSummaryProps> = ({ summary, target, onTargetChange }) => {
  const alerts = [
    { count: summary.counts.exigente, label: 'exigente', plural: 'exigentes', tone: 'text-amber-800 bg-amber-500/12 dark:text-amber-200 dark:bg-amber-400/15' },
    { count: summary.counts['bajo-meta'], label: 'bajo la meta', plural: 'bajo la meta', tone: 'text-amber-800 bg-amber-500/12 dark:text-amber-200 dark:bg-amber-400/15' },
    { count: summary.counts.imposible, label: 'fuera de alcance', plural: 'fuera de alcance', tone: 'text-rose-700 bg-rose-500/10 dark:text-rose-300 dark:bg-rose-400/15' },
    { count: summary.counts.reprobada, label: 'reprobada', plural: 'reprobadas', tone: 'text-rose-700 bg-rose-500/10 dark:text-rose-300 dark:bg-rose-400/15' },
  ].filter((a) => a.count > 0);
  const progress = summary.total ? (summary.withData / summary.total) * 100 : 0;

  return (
    <section aria-label="Resumen" className="space-y-3">
      <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        <Tile label={<label htmlFor="simulador-meta">Tu meta</label>} hint="Nota que quieres sacar en cada materia">
          <TargetControl id="simulador-meta" value={target} onChange={onTargetChange} />
        </Tile>
        <Tile label="Promedio actual" hint="Con lo que llevas: definitivas y cortes 1 y 2">
          <Figure value={summary.averageSoFar} />
        </Tile>
        <Tile label="Promedio por créditos" hint="Solo materias con los tres cortes">
          <Figure value={summary.weightedFinal} />
        </Tile>
        <Tile label="Avance" hint={summary.finished > 0 ? `${summary.finished} con definitiva` : 'Ninguna con definitiva todavía'}>
          <div className="space-y-2">
            <span className="text-3xl font-bold tabular-nums tracking-tight text-fg">
              {summary.withData}
              <span className="text-lg font-semibold text-fg-subtle"> / {summary.total}</span>
            </span>
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-3" aria-hidden>
              <div className="h-full rounded-full bg-ceis-dark transition-[width] duration-300 motion-reduce:transition-none dark:bg-ceis-accent" style={{ width: `${progress}%` }} />
            </div>
            <span className="sr-only">materias con notas</span>
          </div>
        </Tile>
      </div>

      {alerts.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-live="polite" aria-label="Materias que necesitan atención">
          {alerts.map((a) => (
            <li key={a.label} className={cn('rounded-full px-3 py-1 text-xs font-semibold tabular-nums', a.tone)}>
              {a.count} {a.count === 1 ? a.label : a.plural}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
