import React from 'react';
import { AlertTriangle, SearchX } from 'lucide-react';
import type { TableViewState } from '@/helpers/tableState';
import { Button } from './Button';
import { EmptyState } from './EmptyState';

export interface TableMessageProps {
  state: TableViewState;
  error?: { message: string } | null;
  onRetry?: () => void;
  onClearFilters?: () => void;
  emptyTitle?: string;
  emptyDescription?: React.ReactNode;
  emptyAction?: React.ReactNode;
  filteredTitle?: string;
  clearLabel?: string;
}

/** Lo que una tabla dice cuando no hay filas: qué pasó y cómo salir de ahí. */
export const TableMessage: React.FC<TableMessageProps> = ({
  state,
  error,
  onRetry,
  onClearFilters,
  emptyTitle = 'Aún no hay registros',
  emptyDescription,
  emptyAction,
  filteredTitle = 'Ningún registro coincide',
  clearLabel = 'Limpiar filtros',
}) => {
  if (state === 'error') {
    return (
      <div role="alert">
        <EmptyState
          icon={<AlertTriangle className="w-6 h-6" />}
          title="No pudimos cargar la información"
          description={error?.message}
          action={
            onRetry && (
              <Button variant="outline" size="sm" onClick={onRetry}>
                Reintentar
              </Button>
            )
          }
        />
      </div>
    );
  }
  if (state === 'filtered') {
    return (
      <EmptyState
        icon={<SearchX className="w-6 h-6" />}
        title={filteredTitle}
        description="Prueba con otra búsqueda o quita los filtros."
        action={
          onClearFilters && (
            <Button variant="outline" size="sm" onClick={onClearFilters}>
              {clearLabel}
            </Button>
          )
        }
      />
    );
  }
  if (state === 'empty') return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  return null;
};

export default TableMessage;
