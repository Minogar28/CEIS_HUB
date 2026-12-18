import React from 'react';

/** Título de una sección del periodo con su conteo y su acción principal. */
export const SectionHeader: React.FC<{ id: string; title: string; count: string | number; action?: React.ReactNode }> = ({ id, title, count, action }) => (
  <div className="flex flex-wrap items-center justify-between gap-3">
    <h2 id={id} className="text-base font-semibold text-fg">
      {title} <span className="ml-1 font-normal text-fg-muted tabular-nums">{count}</span>
    </h2>
    {action}
  </div>
);
