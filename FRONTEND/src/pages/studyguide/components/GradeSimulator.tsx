import React, { useMemo, useState } from 'react';
import { Calculator, GraduationCap, RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/helpers/utils';
import type { GuideSubject } from '@/types/curriculum.types';
import {
  GRADE_MAX,
  GRADE_MIN,
  WEIGHTS,
  loadGrades,
  loadTarget,
  saveGrades,
  saveTarget,
  simulateSubject,
  summarize,
  type GradeEntry,
  type SimulationStatus,
} from '../helpers/grades';

interface GradeSimulatorProps {
  subjects: GuideSubject[];
  /** Código del pensum: el avance del simulador se guarda por versión. */
  storageCode: string;
}

const STATUS_META: Record<SimulationStatus, { label: string; className: string }> = {
  pendiente: { label: 'Sin datos', className: 'bg-white/10 text-white/70' },
  alcanzable: { label: 'Alcanzable', className: 'bg-emerald-400/20 text-emerald-300' },
  exigente: { label: 'Exigente', className: 'bg-amber-400/20 text-amber-300' },
  imposible: { label: 'Imposible', className: 'bg-rose-400/20 text-rose-300' },
};

const inputClass =
  'h-9 w-20 rounded-lg border border-white/20 bg-white/10 px-2 text-center text-sm font-semibold tabular-nums text-white placeholder:text-white/40 focus:border-ceis-secondary focus:outline-none focus:ring-2 focus:ring-ceis-secondary/40 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none';

const parseInput = (value: string): number | undefined => {
  if (value.trim() === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(GRADE_MAX, Math.max(GRADE_MIN, n)) : undefined;
};

/** Simulador de notas por asignatura: cortes 1 y 2 (30% c/u) y el corte 3 que falta (40%). */
export const GradeSimulator: React.FC<GradeSimulatorProps> = ({ subjects, storageCode }) => {
  const [grades, setGrades] = useState<Record<string, GradeEntry>>(() => loadGrades(storageCode));
  const [target, setTarget] = useState(() => loadTarget(storageCode));

  const sims = useMemo(() => subjects.map((s) => simulateSubject(s, grades[s.code], target)), [subjects, grades, target]);
  const summary = useMemo(() => summarize(sims), [sims]);

  const update = (code: string, field: keyof GradeEntry, raw: string) => {
    setGrades((prev) => {
      const next: Record<string, GradeEntry> = { ...prev };
      const entry = { ...next[code] };
      const value = parseInput(raw);
      if (value === undefined) delete entry[field];
      else entry[field] = value;
      if (entry.c1 === undefined && entry.c2 === undefined) delete next[code];
      else next[code] = entry;
      saveGrades(storageCode, next);
      return next;
    });
  };

  const changeTarget = (raw: string) => {
    const value = parseInput(raw);
    if (value === undefined) return;
    setTarget(value);
    saveTarget(storageCode, value);
  };

  const reset = () => {
    setGrades({});
    localStorage.removeItem(`ceis_grade_sim:${storageCode}`);
  };

  if (subjects.length === 0) return null;

  return (
    <section
      aria-label="Simulador de notas"
      className="space-y-5 rounded-2xl bg-ceis-dark p-6 text-white shadow-[0_20px_48px_-24px_rgb(15_76_129/0.7)] sm:p-8"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Calculator className="h-5 w-5 text-ceis-secondary" /> Simulador de notas
          </h2>
          <p className="text-sm text-white/75">
            Escribe tus notas de los cortes 1 y 2 ({Math.round(WEIGHTS.corte1 * 100)}% cada uno) y mira qué necesitas en el corte 3 ({Math.round(WEIGHTS.corte3 * 100)}%).
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-white/80">
            Meta
            <input
              type="number"
              min={GRADE_MIN}
              max={GRADE_MAX}
              step={0.1}
              value={target}
              onChange={(e) => changeTarget(e.target.value)}
              aria-label="Nota objetivo"
              className={cn(inputClass, 'w-16')}
            />
          </label>
          <Button variant="ghost" size="sm" onClick={reset} className="p-2 text-white/80 hover:bg-white/10 hover:text-white" title="Limpiar notas">
            <RotateCcw className="h-4 w-4" />
            <span className="sr-only">Limpiar simulación</span>
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-white/15 text-left text-xs uppercase tracking-wide text-white/60">
              <th className="py-2 pr-4 font-semibold">Asignatura</th>
              <th className="px-2 py-2 text-center font-semibold">Corte 1 · 30%</th>
              <th className="px-2 py-2 text-center font-semibold">Corte 2 · 30%</th>
              <th className="px-2 py-2 text-center font-semibold">Corte 3 necesario</th>
              <th className="py-2 pl-4 text-right font-semibold">Estado</th>
            </tr>
          </thead>
          <tbody>
            {sims.map((sim) => {
              const entry = grades[sim.subject.code] ?? {};
              const meta = STATUS_META[sim.status];
              return (
                <tr key={sim.subject.id} className="border-b border-white/10 last:border-0">
                  <td className="py-2.5 pr-4">
                    <span className="block font-medium leading-snug">{sim.subject.name}</span>
                    <span className="text-xs tabular-nums text-white/60">
                      {sim.subject.code} · {sim.subject.credits} créditos
                    </span>
                  </td>
                  <td className="px-2 py-2.5 text-center">
                    <input
                      type="number"
                      min={GRADE_MIN}
                      max={GRADE_MAX}
                      step={0.1}
                      inputMode="decimal"
                      placeholder="—"
                      value={entry.c1 ?? ''}
                      onChange={(e) => update(sim.subject.code, 'c1', e.target.value)}
                      aria-label={`Nota corte 1 de ${sim.subject.name}`}
                      className={inputClass}
                    />
                  </td>
                  <td className="px-2 py-2.5 text-center">
                    <input
                      type="number"
                      min={GRADE_MIN}
                      max={GRADE_MAX}
                      step={0.1}
                      inputMode="decimal"
                      placeholder="—"
                      value={entry.c2 ?? ''}
                      onChange={(e) => update(sim.subject.code, 'c2', e.target.value)}
                      aria-label={`Nota corte 2 de ${sim.subject.name}`}
                      className={inputClass}
                    />
                  </td>
                  <td className="px-2 py-2.5 text-center">
                    {sim.needed !== null ? (
                      <span className={cn('text-base font-bold tabular-nums', sim.status === 'imposible' ? 'text-rose-300' : 'text-ceis-secondary')}>
                        {sim.needed.toFixed(1)}
                      </span>
                    ) : (
                      <span className="text-white/40">—</span>
                    )}
                  </td>
                  <td className="py-2.5 pl-4 text-right">
                    <Badge variant="secondary" className={meta.className}>
                      {meta.label}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 pt-4 text-sm text-white/80">
        <span className="inline-flex items-center gap-1.5">
          <GraduationCap className="h-4 w-4 text-ceis-secondary" />
          {summary.conDatos} de {summary.total} asignaturas con notas
        </span>
        {summary.averageSoFar !== null && (
          <span>
            Promedio actual <strong className="tabular-nums text-white">{summary.averageSoFar.toFixed(2)}</strong>
          </span>
        )}
        {summary.counts.exigente > 0 && <span className="text-amber-300">{summary.counts.exigente} exigente(s)</span>}
        {summary.counts.imposible > 0 && <span className="text-rose-300">{summary.counts.imposible} imposible(s)</span>}
      </div>
    </section>
  );
};

export default GradeSimulator;
