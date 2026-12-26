import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, Search, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/helpers/utils';
import { normalizeText } from '@/helpers/text';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { Button } from './Button';
import { Input } from './Input';
import { Select, type SelectOption } from './Select';

interface BaseFilter {
  key: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Siempre tiene un valor (p. ej. el periodo): no cuenta como activo ni se limpia. */
  required?: boolean;
}

export interface SelectFilter extends BaseFilter {
  type?: 'select';
  /** La opción "sin filtrar" usa el valor 'all'. */
  options: SelectOption[];
}

export interface DateFilter extends BaseFilter {
  type: 'date';
}

/** Lista con su propia búsqueda, para elegir entre muchas opciones (p. ej. versiones del pensum). */
export interface SearchListFilter extends BaseFilter {
  type: 'search-list';
  options: { value: string; label: string; description?: string }[];
  searchLabel: string;
  searchPlaceholder: string;
  emptyText: string;
}

export type TableFilter = SelectFilter | DateFilter | SearchListFilter;

const SearchList: React.FC<{ filter: SearchListFilter }> = ({ filter }) => {
  const [query, setQuery] = useState('');
  const results = useMemo(() => {
    const needle = normalizeText(query.trim());
    return needle
      ? filter.options.filter((o) => normalizeText(`${o.label} ${o.description ?? ''}`).includes(needle))
      : filter.options;
  }, [filter.options, query]);

  return (
    <fieldset className="space-y-2">
      <legend className="mb-1.5 block text-xs font-semibold text-fg">{filter.label}</legend>
      <label className="relative block">
        <span className="sr-only">{filter.searchLabel}</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={filter.searchPlaceholder}
          className="h-9 w-full rounded-xl border border-transparent bg-surface-3 pl-9 pr-3 text-sm text-fg placeholder:text-fg-subtle focus:border-ceis-primary/40 focus:bg-surface focus:outline-none focus:ring-4 focus:ring-ceis-primary/15"
        />
      </label>
      {results.length === 0 ? (
        <p className="px-1 py-2 text-sm text-fg-muted">{filter.emptyText}</p>
      ) : (
        <div role="radiogroup" aria-label={filter.label} className="max-h-52 space-y-1 overflow-y-auto pr-0.5">
          {results.map((option) => {
            const selected = option.value === filter.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => filter.onChange(option.value)}
                className={cn(
                  'flex w-full cursor-pointer items-start gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ceis-primary',
                  selected ? 'border-ceis-primary/50 bg-ceis-primary/10' : 'border-transparent hover:bg-surface-3'
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium leading-snug text-fg">{option.label}</span>
                  {option.description && <span className="block text-xs tabular-nums text-fg-muted">{option.description}</span>}
                </span>
                {selected && <Check className="mt-0.5 h-4 w-4 shrink-0 text-ceis-primary" aria-hidden />}
              </button>
            );
          })}
        </div>
      )}
    </fieldset>
  );
};

const isActive = (filter: TableFilter) => !filter.required && filter.value !== '' && filter.value !== 'all';

export interface FilterMenuProps {
  filters: TableFilter[];
  className?: string;
}

/** Un solo icono que abre todos los filtros; el número indica cuántos están aplicados. */
export const FilterMenu: React.FC<FilterMenuProps> = ({ filters, className }) => {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const active = filters.filter(isActive);

  const closeAndRestoreFocus = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, []);
  useEscapeKey(closeAndRestoreFocus, open);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>('select, input')?.focus();
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  return (
    <div ref={rootRef} className={cn('relative shrink-0', className)}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        title="Filtros"
        className={cn(
          'relative inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ceis-primary/40',
          open || active.length
            ? 'border-ceis-primary/40 bg-ceis-primary/10 text-ceis-primary'
            : 'border-border bg-surface text-fg-muted hover:bg-surface-3 hover:text-fg'
        )}
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden />
        <span className="sr-only">{active.length ? `Filtros (${active.length} aplicados)` : 'Filtros'}</span>
        {active.length > 0 && (
          <span aria-hidden className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ceis-dark px-1 text-xs font-bold tabular-nums text-white">
            {active.length}
          </span>
        )}
      </button>

      {open && (
        <div
          ref={panelRef}
          id={panelId}
          role="group"
          aria-label="Filtros"
          className="absolute right-0 top-full z-30 mt-2 w-80 max-w-[calc(100vw-3rem)] space-y-4 rounded-2xl border border-border bg-surface p-4 shadow-xl animate-menu-in"
        >
          {filters.map((filter) =>
            filter.type === 'search-list' ? (
              <SearchList key={filter.key} filter={filter} />
            ) : filter.type === 'date' ? (
              <Input
                key={filter.key}
                id={`${panelId}-${filter.key}`}
                type="date"
                label={filter.label}
                value={filter.value}
                onChange={(e) => filter.onChange(e.target.value)}
              />
            ) : (
              <Select
                key={filter.key}
                id={`${panelId}-${filter.key}`}
                label={filter.label}
                options={filter.options}
                value={filter.value}
                onChange={(e) => filter.onChange(e.target.value)}
              />
            )
          )}
          {filters.some((f) => !f.required) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-full"
              disabled={active.length === 0}
              onClick={() => active.forEach((f) => f.onChange(f.type === 'date' ? '' : 'all'))}
            >
              Limpiar filtros
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default FilterMenu;
