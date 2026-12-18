import React from 'react';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/helpers/utils';
import { Skeleton } from './Skeleton';
import { EmptyState } from './EmptyState';

export type SortDirection = 'asc' | 'desc';

export interface SortState {
  field: string;
  direction: SortDirection;
}

export interface Column<T> {
  /** Identificador de la columna; se envía al backend como `sortBy` si es ordenable. */
  key: string;
  header: React.ReactNode;
  render: (row: T) => React.ReactNode;
  sortable?: boolean;
  /** Clases para la celda (ancho, alineación…). */
  className?: string;
  /** Oculta la columna en móvil. */
  hideOnMobile?: boolean;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: (row: T) => string;
  isLoading?: boolean;
  /** Ordenamiento controlado; la página decide si ordena en cliente o pide al backend. */
  sort?: SortState | null;
  onSortChange?: (sort: SortState) => void;
  onRowClick?: (row: T) => void;
  emptyTitle?: string;
  emptyDescription?: React.ReactNode;
  emptyAction?: React.ReactNode;
  /** Normalmente <TableToolbar />: búsqueda y un único icono de filtros. */
  toolbar?: React.ReactNode;
  /** <Pagination />, siempre visible. */
  footer?: React.ReactNode;
  className?: string;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  isLoading = false,
  sort,
  onSortChange,
  onRowClick,
  emptyTitle = 'Sin resultados',
  emptyDescription,
  emptyAction,
  toolbar,
  footer,
  className,
}: DataTableProps<T>) {
  const handleSort = (col: Column<T>) => {
    if (!col.sortable || !onSortChange) return;
    const direction: SortDirection =
      sort?.field === col.key && sort.direction === 'asc' ? 'desc' : 'asc';
    onSortChange({ field: col.key, direction });
  };

  return (
    <div
      className={cn(
        'bg-surface border border-border rounded-2xl flex flex-col',
        className
      )}
    >
      {toolbar && <div className="p-4 border-b border-border">{toolbar}</div>}

      {/* Sin overflow-hidden en el marco: recortaría el panel de filtros */}
      <div className="overflow-x-auto first:rounded-t-2xl">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-surface-2 border-b border-border">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    'text-left px-4 py-3 text-xs font-bold uppercase tracking-wider text-fg-muted whitespace-nowrap',
                    col.hideOnMobile && 'hidden md:table-cell',
                    col.className
                  )}
                >
                  {col.sortable && onSortChange ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col)}
                      className="inline-flex items-center gap-1.5 hover:text-fg transition-colors cursor-pointer uppercase"
                    >
                      {col.header}
                      {sort?.field !== col.key ? (
                        <ChevronsUpDown className="w-3 h-3 opacity-50" />
                      ) : sort.direction === 'asc' ? (
                        <ArrowUp className="w-3 h-3 text-ceis-primary" />
                      ) : (
                        <ArrowDown className="w-3 h-3 text-ceis-primary" />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {isLoading &&
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={`sk-${i}`} className="border-b border-border last:border-0">
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn('px-4 py-3.5', col.hideOnMobile && 'hidden md:table-cell')}
                    >
                      <Skeleton className="h-4 w-full max-w-40" />
                    </td>
                  ))}
                </tr>
              ))}

            {!isLoading &&
              data.map((row) => (
                <tr
                  key={rowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    'border-b border-border last:border-0 transition-colors',
                    onRowClick ? 'cursor-pointer hover:bg-surface-2' : 'hover:bg-surface-2/60'
                  )}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        'px-4 py-3.5 text-fg align-middle',
                        col.hideOnMobile && 'hidden md:table-cell',
                        col.className
                      )}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {!isLoading && data.length === 0 && (
        <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
      )}

      {footer && <div className="p-4 border-t border-border">{footer}</div>}
    </div>
  );
}

export default DataTable;
