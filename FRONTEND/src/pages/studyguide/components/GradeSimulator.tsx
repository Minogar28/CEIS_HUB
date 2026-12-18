import React, { useMemo, useState } from 'react';
import { Calculator, GraduationCap, RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/helpers/utils';
import type { GuideSubject } from '@/types/curriculum.types';
import {
  WEIGHTS,
  clearGrades,
  loadGrades,
  loadTarget,
  parseGrade,
  saveGrades,
  saveTarget,
  simulateSubject,
  summarize,
  type GradeEntry,
  type GradeField,
  type SimulationStatus,
} from '../helpers/grades';

interface GradeSimulatorProps {
  /** Todas las asignaturas del semestre: el resumen las cuenta todas. */
  subjects: GuideSubject[];
  /** Asignaturas que deja ver la búsqueda (null = todas). */
  visibleCodes: Set<string> | null;
  /** Código del pensum: las notas se guardan por versión. */
  storageCode: string;
}

const STATUS_META: Record<SimulationStatus, { label: string; className: string }> = {
  pendiente: { label: 'Sin datos', className: 'bg-white/10 text-white/75' },
  asegurada: { label: 'Asegurada', className: 'bg-emerald-400/20 text-emerald-200' },
  alcanzable: { label: 'Alcanzable', className: 'bg-emerald-400/20 text-emerald-200' },
  exigente: { label: 'Exigente', className: 'bg-amber-400/20 text-amber-200' },
  imposible: { label: 'Imposible', className: 'bg-rose-400/20 text-rose-200' },
  cumplida: { label: 'Meta cumplida', className: 'bg-emerald-400/20 text-emerald-200' },
  'bajo-meta': { label: 'Bajo la meta', className: 'bg-amber-400/20 text-amber-200' },
  reprobada: { label: 'Reprobada', className: 'bg-rose-400/20 text-rose-200' },
};

const CUTS: { field: GradeField; label: string; weight: number }[] = [
  { field: 'c1', label: 'Corte 1', weight: WEIGHTS.c1 },
  { field: 'c2', label: 'Corte 2', weight: WEIGHTS.c2 },
  { field: 'c3', label: 'Corte 3', weight: WEIGHTS.c3 },
];

const pct = (w: number) => `${Math.round(w * 100)}%`;
/** 3,5 · 4,25 (coma decimal, como en las notas de la universidad). */
export const formatGrade = (n: number) => n.toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 2 });

const inputClass =
  'h-9 w-16 rounded-lg border border-white/20 bg-white/10 px-2 text-center text-sm font-semibold tabular-nums text-white placeholder:text-white/45 focus:border-ceis-secondary focus:outline-none focus:ring-2 focus:ring-ceis-secondary/40';

interface GradeInputProps {
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  label: string;
  placeholder?: string;
  className?: string;
}

/** Campo de nota: mientras se escribe se respeta el texto ("3," o "4.5"); al salir se normaliza. */
const GradeInput: React.FC<GradeInputProps> = ({ value, onChange, label, placeholder = '—', className }) => {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      type="text"
      inputMode="decimal"
      autoComplete="off"
      placeholder={placeholder}
      value={draft ?? (value === undefined ? '' : formatGrade(value))}
      onChange={(e) => {
        setDraft(e.target.value);
        onChange(parseGrade(e.target.value));
      }}
      onBlur={() => setDraft(null)}
      aria-label={label}
      className={cn(inputClass, className)}
    />
  );
};

/** Simulador por asignatura: tres cortes (30%, 30% y 40%), lo que falta para la meta y la definitiva. */
export const GradeSimulator: React.FC<GradeSimulatorProps> = ({ subjects, visibleCodes, storageCode }) => {
  const [grades, setGrades] = useState<Record<string, GradeEntry>>(() => loadGrades(storageCode));
  const [target, setTarget] = useState(() => loadTarget(storageCode));

  const sims = useMemo(() => subjects.map((s) => simulateSubject(s, grades[s.code], target)), [subjects, grades, target]);
  const summary = useMemo(() => summarize(sims), [sims]);
  const visible = visibleCodes ? sims.filter((s) => visibleCodes.has(s.subject.code)) : sims;

  const update = (code: string, field: GradeField, value: number | undefined) => {
    setGrades((prev) => {
      const entry: GradeEntry = { ...prev[code] };
      if (value === undefined) delete entry[field];
      else entry[field] = value;
      const next = { ...prev };
      if (Object.keys(entry).length === 0) delete next[code];
      else next[code] = entry;
      saveGrades(storageCode, next);
      return next;
    });
  };

  const changeTarget = (value: number | undefined) => {
    if (value === undefined) return;
    setTarget(value);
    saveTarget(storageCode, value);
  };

  const reset = () => {
    setGrades({});
    clearGrades(storageCode);
  };

  if (subjects.length === 0) return null;

  return (
    <section
      aria-labelledby="simulador-titulo"
      className="space-y-5 rounded-2xl bg-ceis-dark p-6 text-white shadow-[0_20px_48px_-24px_rgb(15_76_129/0.7)] sm:p-8"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h2 id="simulador-titulo" className="flex items-center gap-2 text-lg font-semibold">
            <Calculator className="h-5 w-5 text-ceis-secondary" aria-hidden /> Simulador de notas
          </h2>
          <p className="text-sm text-white/80">
            Escribe tus cortes ({CUTS.map((c) => `${c.label.toLowerCase()} ${pct(c.weight)}`).join(', ')}). Con los dos primeros
            ves cuánto necesitas en el tercero; con los tres, tu definitiva.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-white/85">
            Meta
            <GradeInput value={target} onChange={changeTarget} label="Nota objetivo" className="w-14" />
          </label>
          <Button
            variant="ghost"
            size="sm"
            onClick={reset}
            disabled={Object.keys(grades).length === 0}
            className="p-2 text-white/80 hover:bg-white/10 hover:text-white"
            title="Borrar las notas"
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
            <span className="sr-only">Borrar las notas del simulador</span>
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <caption className="sr-only">Notas por asignatura del semestre</caption>
          <thead>
            <tr className="border-b border-white/15 text-left text-xs uppercase tracking-wide text-white/70">
              <th scope="col" className="py-2 pr-4 font-semibold">Asignatura</th>
              {CUTS.map((c) => (
                <th key={c.field} scope="col" className="px-2 py-2 text-center font-semibold">
                  {c.label} · {pct(c.weight)}
                </th>
              ))}
              <th scope="col" className="px-2 py-2 text-center font-semibold">Resultado</th>
              <th scope="col" className="py-2 pl-4 text-right font-semibold">Estado</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="py-6 text-center text-white/70">Ninguna asignatura coincide con la búsqueda.</td>
              </tr>
            )}
            {visible.map((sim) => {
              const { subject } = sim;
              const entry = grades[subject.code] ?? {};
              const meta = STATUS_META[sim.status];
              return (
                <tr key={subject.id} className="border-b border-white/10 last:border-0">
                  <th scope="row" className="py-2.5 pr-4 text-left font-normal">
                    <span className="block font-medium leading-snug">{subject.name}</span>
                    <span className="text-xs tabular-nums text-white/70">
                      {subject.code} · {subject.credits} créditos
                    </span>
                  </th>
                  {CUTS.map((c) => (
                    <td key={c.field} className="px-2 py-2.5 text-center">
                      <GradeInput
                        value={entry[c.field]}
                        onChange={(v) => update(subject.code, c.field, v)}
                        label={`${c.label} de ${subject.name}`}
                        // En el corte 3 se sugiere lo que hace falta para la meta
                        placeholder={c.field === 'c3' && sim.needed !== null ? formatGrade(sim.needed) : '—'}
                      />
                    </td>
                  ))}
                  <td className="px-2 py-2.5 text-center">
                    {sim.final !== null ? (
                      <span className="inline-flex flex-col items-center leading-tight">
                        <span className={cn('text-base font-bold tabular-nums', sim.status === 'reprobada' ? 'text-rose-200' : 'text-white')}>
                          {formatGrade(sim.final)}
                        </span>
                        <span className="text-[11px] text-white/70">definitiva</span>
                      </span>
                    ) : sim.needed !== null ? (
                      <span className="inline-flex flex-col items-center leading-tight">
                        <span className={cn('text-base font-bold tabular-nums', sim.status === 'imposible' ? 'text-rose-200' : 'text-ceis-secondary')}>
                          {formatGrade(sim.needed)}
                        </span>
                        <span className="text-[11px] text-white/70">necesitas en el corte 3</span>
                      </span>
                    ) : (
                      <span className="text-white/50">—</span>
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

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 pt-4 text-sm text-white/85" aria-live="polite">
        <span className="inline-flex items-center gap-1.5">
          <GraduationCap className="h-4 w-4 text-ceis-secondary" aria-hidden />
          {summary.withData} de {summary.total} asignaturas con notas
          {summary.finished > 0 && ` · ${summary.finished} con definitiva`}
        </span>
        {summary.averageSoFar !== null && (
          <span>
            Promedio actual <strong className="tabular-nums text-white">{formatGrade(summary.averageSoFar)}</strong>
          </span>
        )}
        {summary.weightedFinal !== null && (
          <span>
            Promedio por créditos <strong className="tabular-nums text-white">{formatGrade(summary.weightedFinal)}</strong>
          </span>
        )}
        {summary.counts.exigente > 0 && <span className="text-amber-200">{summary.counts.exigente} exigente(s)</span>}
        {summary.counts.imposible > 0 && <span className="text-rose-200">{summary.counts.imposible} imposible(s)</span>}
        {summary.counts.reprobada > 0 && <span className="text-rose-200">{summary.counts.reprobada} reprobada(s)</span>}
      </div>
    </section>
  );
};

export default GradeSimulator;
