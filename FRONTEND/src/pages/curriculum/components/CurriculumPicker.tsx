import React, { useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { cn } from '@/helpers/utils';
import { normalizeText } from '@/helpers/text';
import type { Curriculum } from '@/types/curriculum.types';

interface CurriculumPickerProps {
  curricula: Curriculum[];
  activeCode: string | null;
  onSelect: (code: string) => void;
}

/** Busca entre las versiones del pensum (nombre, código o año) y elige cuál ver. */
export const CurriculumPicker: React.FC<CurriculumPickerProps> = ({ curricula, activeCode, onSelect }) => {
  const [query, setQuery] = useState('');
  const results = useMemo(() => {
    const needle = normalizeText(query.trim());
    const matches = needle
      ? curricula.filter((c) => normalizeText(`${c.name} ${c.code} ${c.year}`).includes(needle))
      : curricula;
    // Vigentes primero, y dentro de cada grupo el más reciente arriba
    return [...matches].sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent) || b.year - a.year);
  }, [curricula, query]);

  return (
    <section aria-label="Versiones del pensum" className="space-y-3 rounded-2xl border border-border bg-surface p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-sm font-semibold text-fg">
          Pensums <span className="font-normal text-fg-muted">({curricula.length})</span>
        </h2>
        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">Buscar pensum</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, código o año"
            className="h-10 w-full rounded-xl border border-border bg-surface-3 pl-9 pr-3 text-sm text-fg placeholder:text-fg-subtle focus:bg-surface focus:outline-none focus:ring-4 focus:ring-ceis-primary/15"
          />
        </label>
      </div>

      {results.length === 0 ? (
        <p className="px-1 py-3 text-sm text-fg-muted">Ningún pensum coincide con “{query}”.</p>
      ) : (
        <div role="radiogroup" aria-label="Elige el pensum" className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
          {results.map((c) => {
            const selected = c.code === activeCode;
            return (
              <div key={c.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onSelect(c.code)}
                  className={cn(
                    'flex w-full cursor-pointer items-start gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ceis-primary',
                    selected ? 'border-ceis-primary bg-ceis-primary/10' : 'border-border hover:bg-surface-3'
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-fg">{c.name}</span>
                    <span className="mt-0.5 block text-xs text-fg-muted tabular-nums">
                      {c.code} · {c.year} · {c.subjectsCount} materias · {c.totalCredits} créditos
                    </span>
                    {!c.isCurrent && <span className="mt-1 inline-block text-xs font-medium text-amber-700 dark:text-amber-300">No vigente</span>}
                  </span>
                  {selected && <Check className="mt-0.5 h-4 w-4 shrink-0 text-ceis-primary" aria-hidden />}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
