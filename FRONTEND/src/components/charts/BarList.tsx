import React from 'react';

export interface BarListItem {
  key: string;
  label: string;
  value: number;
}

/** Barras horizontales con su valor al final; el porcentaje sale al pasar el cursor. */
export const BarList: React.FC<{ items: BarListItem[]; unit: string }> = ({ items, unit }) => {
  const max = Math.max(1, ...items.map((i) => i.value));
  const total = items.reduce((sum, i) => sum + i.value, 0);
  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const share = total ? Math.round((item.value / total) * 100) : 0;
        return (
          <li key={item.key} className="group relative grid grid-cols-[minmax(5rem,9rem)_1fr] items-center gap-3 rounded-lg py-1.5 text-sm hover:bg-surface-2">
            <span className="truncate text-fg-muted" title={item.label}>
              {item.label}
            </span>
            <span className="flex items-center gap-2">
              <span className="h-3 rounded-r bg-ceis-accent" style={{ width: `${(item.value / max) * 82}%`, minWidth: item.value ? 2 : 0 }} aria-hidden />
              <span className="font-semibold tabular-nums text-fg">{item.value.toLocaleString('es-CO')}</span>
            </span>
            <span className="pointer-events-none absolute -top-8 right-2 z-10 hidden whitespace-nowrap rounded-lg border border-border bg-surface px-2.5 py-1 text-xs text-fg shadow-lg group-hover:block">
              {share} % de las {unit}
            </span>
          </li>
        );
      })}
    </ul>
  );
};

export default BarList;
