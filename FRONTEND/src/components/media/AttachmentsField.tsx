import React, { useId, useRef, useState } from 'react';
import { Loader2, Paperclip, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { ApiError } from '@/helpers/apiError';
import { cn } from '@/helpers/utils';
import { deleteAttachment, listAttachments, uploadAttachment } from '@/services/media.service';
import { ATTACHMENT_ACCEPT, ATTACHMENT_MIME_TYPES, MAX_ATTACHMENTS, type MediaEntity } from '@/types/media.types';
import { AttachmentRow } from './AttachmentRow';

export interface AttachmentsFieldProps {
  entity: MediaEntity;
  /** Registro ya guardado: los cambios se aplican al momento. */
  entityId?: string;
  /** Registro nuevo: los archivos esperan en cola y el formulario los sube al guardar. */
  pending?: File[];
  onPendingChange?: (files: File[]) => void;
  disabled?: boolean;
}

const EXTENSIONS = ATTACHMENT_ACCEPT.split(',');
const isAllowed = (file: File) =>
  ATTACHMENT_MIME_TYPES.includes(file.type) || EXTENSIONS.some((ext) => file.name.toLowerCase().endsWith(ext));

const iconButton = 'p-2 hover:text-rose-600';

/** Adjuntos PDF/Word/Excel/PowerPoint de una noticia, evento o semillero. */
export const AttachmentsField: React.FC<AttachmentsFieldProps> = ({
  entity,
  entityId,
  pending = [],
  onPendingChange,
  disabled = false,
}) => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState<{ name: string; progress: number } | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const saved = useAsyncResource(
    () => (entityId ? listAttachments(entity, entityId) : Promise.resolve([])),
    [entity, entityId ?? null]
  );
  const savedFiles = saved.data ?? [];
  const count = entityId ? savedFiles.length : pending.length;
  const isBusy = disabled || uploading !== null;

  const addFiles = async (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (!files.length) return;
    const valid = files.filter(isAllowed);
    if (valid.length < files.length) toast.error('Solo se admiten PDF, Word, Excel y PowerPoint.');
    const room = MAX_ATTACHMENTS - count;
    if (valid.length > room) toast.error(`Máximo ${MAX_ATTACHMENTS} adjuntos por registro.`);
    const accepted = valid.slice(0, Math.max(0, room));
    if (inputRef.current) inputRef.current.value = '';
    if (!accepted.length) return;

    if (!entityId) {
      onPendingChange?.([...pending, ...accepted]);
      return;
    }
    for (const file of accepted) {
      setUploading({ name: file.name, progress: 0 });
      try {
        await uploadAttachment(entity, entityId, file, (progress) => setUploading({ name: file.name, progress }));
      } catch (err) {
        toast.error(err instanceof ApiError ? `${file.name}: ${err.message}` : `No se pudo adjuntar ${file.name}`);
      }
    }
    setUploading(null);
    saved.reload();
  };

  const removeSaved = async (id: string) => {
    setRemovingId(id);
    try {
      await deleteAttachment(id);
      saved.reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'No se pudo quitar el adjunto');
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={inputId} className="flex items-center gap-2 text-sm font-medium text-fg">
          <Paperclip className="h-4 w-4 text-fg-muted" /> Documentos adjuntos
        </label>
        <span className="text-xs text-fg-muted tabular-nums">
          {count}/{MAX_ATTACHMENTS}
        </span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isBusy) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (!isBusy) void addFiles(e.dataTransfer.files);
        }}
        className={cn(
          'flex flex-col items-center gap-2 rounded-2xl border border-dashed px-4 py-5 text-center transition-colors sm:flex-row sm:text-left',
          isDragging ? 'border-ceis-primary bg-ceis-primary/5' : 'border-border-strong bg-surface-2'
        )}
      >
        <span className="flex-1 text-sm text-fg-muted">
          Arrastra aquí PDF, Word, Excel o PowerPoint
          {!entityId && <span className="block text-xs">Se subirán cuando guardes.</span>}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={isBusy || count >= MAX_ATTACHMENTS}
          leftIcon={<Upload className="h-4 w-4" />}
        >
          Elegir archivos
        </Button>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          multiple
          accept={ATTACHMENT_ACCEPT}
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => void addFiles(e.target.files)}
        />
      </div>

      {uploading && (
        <p className="flex items-center gap-2 text-xs text-fg-muted" role="status">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Subiendo {uploading.name}… {uploading.progress}%
        </p>
      )}

      {(entityId ? savedFiles.length > 0 : pending.length > 0) && (
        <ul className="space-y-2">
          {entityId
            ? savedFiles.map((file) => (
                <AttachmentRow
                  key={file.id}
                  name={file.name}
                  mimeType={file.mimeType}
                  size={file.size}
                  actions={
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className={iconButton}
                      title={`Quitar ${file.name}`}
                      isLoading={removingId === file.id}
                      disabled={disabled}
                      onClick={() => void removeSaved(file.id)}
                    >
                      {removingId !== file.id && <Trash2 className="h-4 w-4" />}
                      <span className="sr-only">Quitar {file.name}</span>
                    </Button>
                  }
                />
              ))
            : pending.map((file, index) => (
                <AttachmentRow
                  key={`${file.name}-${index}`}
                  name={file.name}
                  mimeType={file.type}
                  size={file.size}
                  note="pendiente"
                  actions={
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className={iconButton}
                      title={`Quitar ${file.name}`}
                      disabled={disabled}
                      onClick={() => onPendingChange?.(pending.filter((_, i) => i !== index))}
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Quitar {file.name}</span>
                    </Button>
                  }
                />
              ))}
        </ul>
      )}
    </div>
  );
};

export default AttachmentsField;
