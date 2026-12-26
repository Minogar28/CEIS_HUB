import React from 'react';
import { AlertTriangle, SearchX } from 'lucide-react';
import type { DetailStatus } from '@/hooks/useContentDetail';
import { Button } from './Button';
import { Spinner } from './Spinner';

/** Aviso sobre el listado cuando el enlace directo no se puede abrir (o todavía está cargando). */
export const DetailNotice: React.FC<{
  status: DetailStatus;
  /** «ese comunicado», «ese evento». */
  subject: string;
  onRetry: () => void;
  onDismiss: () => void;
}> = ({ status, subject, onRetry, onDismiss }) => {
  if (status === 'closed' || status === 'open') return null;
  if (status === 'loading') {
    return (
      <p role="status" className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 text-sm text-fg-muted">
        <Spinner size="sm" /> Abriendo {subject}…
      </p>
    );
  }
  const missing = status === 'missing';
  const Icon = missing ? SearchX : AlertTriangle;
  return (
    <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-danger/40 bg-surface p-4 sm:flex-row sm:items-center">
      <Icon className="h-5 w-5 shrink-0 text-danger" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-fg">{missing ? `No encontramos ${subject}` : `No pudimos cargar ${subject}`}</p>
        <p className="text-sm text-fg-muted">
          {missing ? 'Puede que se haya retirado o que el enlace esté incompleto. Abajo está todo lo publicado.' : 'El servidor no respondió. Tu enlace sigue siendo válido.'}
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        {!missing && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            Reintentar
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={onDismiss}>
          Descartar aviso
        </Button>
      </div>
    </div>
  );
};

export default DetailNotice;
