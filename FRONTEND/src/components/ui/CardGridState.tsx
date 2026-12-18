import React from 'react';
import { AlertTriangle } from 'lucide-react';
import type { ApiError } from '@/helpers/apiError';
import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { Skeleton } from './Skeleton';

export interface CardGridStateProps {
  isLoading: boolean;
  error: ApiError | null;
  onRetry: () => void;
  /** Cantidad de tarjetas fantasma mientras carga. */
  placeholders?: number;
  children: React.ReactNode;
}

/** Envuelve una grilla de tarjetas públicas: esqueleto al cargar y reintento ante error. */
export const CardGridState: React.FC<CardGridStateProps> = ({
  isLoading,
  error,
  onRetry,
  placeholders = 6,
  children,
}) => {
  if (isLoading) {
    return (
      <div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        role="status"
        aria-busy="true"
        aria-label="Cargando"
      >
        {Array.from({ length: placeholders }, (_, i) => (
          <Skeleton key={i} className="h-72 rounded-2xl" />
        ))}
      </div>
    );
  }
  if (error) {
    return (
      <EmptyState
        icon={<AlertTriangle className="w-6 h-6" />}
        title="No pudimos cargar el contenido"
        description={error.message}
        action={
          <Button variant="outline" size="sm" onClick={onRetry}>
            Reintentar
          </Button>
        }
      />
    );
  }
  return <>{children}</>;
};

export default CardGridState;
