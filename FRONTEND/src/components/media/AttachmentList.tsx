import React from 'react';
import { Download, ExternalLink, Paperclip } from 'lucide-react';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { downloadUrl, mediaUrl } from '@/helpers/media';
import { listAttachments } from '@/services/media.service';
import type { MediaEntity } from '@/types/media.types';
import { Skeleton } from '@/components/ui/Skeleton';
import { AttachmentRow } from './AttachmentRow';

export interface AttachmentListProps {
  entity: MediaEntity;
  entityId: string;
  title?: string;
}

const linkClass =
  'inline-flex h-8 w-8 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-surface-3 hover:text-ceis-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ceis-primary/40';

/** Documentos públicos de una noticia, evento o semillero. No pinta nada si no hay. */
export const AttachmentList: React.FC<AttachmentListProps> = ({ entity, entityId, title = 'Documentos' }) => {
  const { data, isLoading } = useAsyncResource(() => listAttachments(entity, entityId), [entity, entityId]);

  if (isLoading) return <Skeleton className="h-14 w-full rounded-xl" />;
  if (!data || data.length === 0) return null;

  return (
    <section aria-label={title} className="space-y-2.5">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-fg">
        <Paperclip className="h-4 w-4 text-fg-muted" /> {title}
        <span className="text-xs font-normal text-fg-muted tabular-nums">({data.length})</span>
      </h3>
      <ul className="space-y-2">
        {data.map((file) => (
          <AttachmentRow
            key={file.id}
            name={file.name}
            mimeType={file.mimeType}
            size={file.size}
            actions={
              <>
                {file.mimeType === 'application/pdf' && (
                  <a href={mediaUrl(file.url)} target="_blank" rel="noopener noreferrer" className={linkClass} title={`Abrir ${file.name}`}>
                    <ExternalLink className="h-4 w-4" />
                    <span className="sr-only">Abrir {file.name}</span>
                  </a>
                )}
                <a href={downloadUrl(file.url)} className={linkClass} title={`Descargar ${file.name}`} download>
                  <Download className="h-4 w-4" />
                  <span className="sr-only">Descargar {file.name}</span>
                </a>
              </>
            }
          />
        ))}
      </ul>
    </section>
  );
};

export default AttachmentList;
