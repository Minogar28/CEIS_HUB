import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/helpers/utils';
import { GRADE_MAX, GRADE_MIN, formatGrade, parseGrade } from '../helpers/grades';

const fieldClass =
  'h-10 w-full rounded-lg border border-border bg-surface px-2 text-center text-sm font-semibold tabular-nums text-fg placeholder:font-normal placeholder:text-fg-subtle transition-colors hover:border-border-strong focus:border-ceis-dark focus:outline-none focus:ring-2 focus:ring-ceis-dark/20 dark:focus:border-ceis-accent dark:focus:ring-ceis-accent/25';

export interface GradeInputProps {
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  /** Nombre accesible completo («Corte 1 de Cálculo I»). */
  label: string;
  placeholder?: string;
  className?: string;
  id?: string;
}

/** Campo de nota: mientras se escribe se respeta el texto ("3," o "4.5"); al salir se normaliza a 1,0–5,0. */
export const GradeInput: React.FC<GradeInputProps> = ({ value, onChange, label, placeholder = '—', className, id }) => {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      id={id}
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
      onFocus={(e) => e.currentTarget.select()}
      aria-label={label}
      className={cn(fieldClass, className)}
    />
  );
};

const STEP = 0.1;
const clamp = (n: number) => Math.round(Math.min(GRADE_MAX, Math.max(GRADE_MIN, n)) * 10) / 10;

const stepButton =
  'flex h-10 w-9 shrink-0 cursor-pointer items-center justify-center text-fg-muted transition-colors hover:bg-surface-3 hover:text-fg disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ceis-dark/30';

/** Meta con pasos de 0,1: botones − y + a los lados del campo. */
export const TargetControl: React.FC<{ value: number; onChange: (value: number) => void; id: string }> = ({ value, onChange, id }) => (
  <div className="flex w-36 items-stretch overflow-hidden rounded-lg border border-border bg-surface">
    <button type="button" className={stepButton} onClick={() => onChange(clamp(value - STEP))} disabled={value <= GRADE_MIN} aria-label="Bajar la meta">
      <Minus className="h-3.5 w-3.5" aria-hidden />
    </button>
    <GradeInput
      id={id}
      value={value}
      onChange={(v) => v !== undefined && onChange(v)}
      label="Nota objetivo"
      className="h-10 rounded-none border-0 border-x border-border text-base focus:ring-inset"
    />
    <button type="button" className={stepButton} onClick={() => onChange(clamp(value + STEP))} disabled={value >= GRADE_MAX} aria-label="Subir la meta">
      <Plus className="h-3.5 w-3.5" aria-hidden />
    </button>
  </div>
);
