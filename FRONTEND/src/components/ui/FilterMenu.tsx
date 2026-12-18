import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { cn } from '@/helpers/utils';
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

export type TableFilter = SelectFilter | DateFilter;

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
        aria-label={active.length ? `Filtros (${active.length} aplicados)` : 'Filtros'}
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
        <SlidersHorizontal className="h-4 w-4" />
        {active.length > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ceis-dark px-1 text-[11px] font-bold tabular-nums text-white">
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
          className="absolute right-0 top-full z-30 mt-2 w-72 max-w-[calc(100vw-3rem)] space-y-4 rounded-2xl border border-border bg-surface p-4 shadow-xl animate-fade-in"
        >
          {filters.map((filter) =>
            filter.type === 'date' ? (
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
