import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/helpers/utils';

export interface PaginationProps {
  page: number;
  totalPages: number;
  total?: number;
  onPageChange: (page: number) => void;
  className?: string;
}

/** Devuelve los números a pintar, con `null` como separador elidido. */
function buildRange(page: number, totalPages: number): (number | null)[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);

  const pages: (number | null)[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);

  if (start > 2) pages.push(null);
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < totalPages - 1) pages.push(null);
  pages.push(totalPages);

  return pages;
}

/** Siempre visible, también con una sola página: el total y la posición nunca desaparecen. */
export const Pagination: React.FC<PaginationProps> = ({ page, totalPages: pages, total, onPageChange, className }) => {
  const totalPages = Math.max(1, pages);
  const btn =
    'inline-flex items-center justify-center min-w-8 h-8 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';

  return (
    <div className={cn('flex items-center justify-between gap-4 flex-wrap', className)}>
      {typeof total === 'number' && (
        <p className="text-xs text-fg-muted tabular-nums" aria-live="polite">
          {total} {total === 1 ? 'registro' : 'registros'} · página {page} de {totalPages}
        </p>
      )}
      <nav className="flex items-center gap-1 ml-auto" aria-label="Paginación">
        <button
          type="button"
          className={cn(btn, 'text-fg-muted hover:bg-surface-3 hover:text-fg')}
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Página anterior"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {buildRange(page, totalPages).map((p, i) =>
          p === null ? (
            <span key={`gap-${i}`} className="px-1 text-xs text-fg-subtle">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              aria-label={`Página ${p}`}
              aria-current={p === page ? 'page' : undefined}
              className={cn(
                btn,
                p === page ? 'bg-ceis-primary text-white' : 'text-fg-muted hover:bg-surface-3 hover:text-fg'
              )}
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          className={cn(btn, 'text-fg-muted hover:bg-surface-3 hover:text-fg')}
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Página siguiente"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </nav>
    </div>
  );
};

export default Pagination;
