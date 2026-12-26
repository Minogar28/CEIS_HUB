import React from 'react';
import { cn } from '@/helpers/utils';

export interface FilterChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected: boolean;
}

/** Filtro de un toque de las páginas públicas (categoría, semestre, línea…). */
export const FilterChip: React.FC<FilterChipProps> = ({ selected, className, children, ...props }) => (
  <button
    type="button"
    // Como pestaña anuncia su selección con aria-selected, que no admite aria-pressed
    aria-pressed={props.role === 'tab' ? undefined : selected}
    className={cn(
      'px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ceis-primary/40',
      selected
        ? 'bg-ceis-primary text-white border-ceis-primary'
        : 'bg-surface text-fg-muted border-border hover:bg-surface-2 hover:text-fg',
      className
    )}
    {...props}
  >
    {children}
  </button>
);

export default FilterChip;
