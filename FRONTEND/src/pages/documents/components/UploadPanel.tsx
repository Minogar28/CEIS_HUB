import React from 'react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/ui/FileDropzone';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Select } from '@/components/ui/Select';
import { formatBytes } from '@/helpers/utils';
import { ACCEPT_ATTRIBUTE, ACCEPTED_MIME_TYPES, MAX_UPLOAD_BYTES, type DocumentCategory } from '@/types/documents.types';
import type { DocumentsState } from './types';

/** Categoría de lo que se sube, zona para soltar archivos y progreso de las subidas. */
export const UploadPanel: React.FC<{ doc: DocumentsState; categoryOptions: { value: string; label: string }[] }> = ({ doc, categoryOptions }) => (
  <div className="mb-4 space-y-3">
    <div className="sm:max-w-64">
      <Select
        label="Categoría de los archivos que subas"
        options={[{ value: '', label: 'Sin categoría' }, ...categoryOptions]}
        value={doc.uploadCategory}
        onChange={(e) => doc.setUploadCategory(e.target.value as DocumentCategory)}
      />
    </div>

    <FileDropzone
      onFiles={doc.uploadFiles}
      accept={ACCEPT_ATTRIBUTE}
      acceptedMimeTypes={ACCEPTED_MIME_TYPES}
      maxSizeBytes={MAX_UPLOAD_BYTES}
      onRejected={(rejected, reason) => {
        if (reason === 'size') {
          toast.error(
            `${rejected.length} archivo(s) superan el máximo de ${formatBytes(MAX_UPLOAD_BYTES)}`
          );
        } else if (reason === 'type') {
          toast.error(
            `${rejected.length} archivo(s) tienen un formato no permitido. Consulta los formatos admitidos.`
          );
        }
      }}
      hint={`PDF, Office, imágenes, TXT, CSV o ZIP · máximo ${formatBytes(MAX_UPLOAD_BYTES)} por archivo`}
    />

    {doc.activeUploads.length > 0 && (
      <div className="bg-surface border border-border rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-fg-muted">
            Subidas en curso
          </h3>
          <button
            type="button"
            onClick={() => doc.setUploads([])}
            className="text-xs text-fg-muted hover:text-fg cursor-pointer"
          >
            Limpiar
          </button>
        </div>
        {doc.activeUploads.map((task) => (
          <div key={task.id}>
            <div className="flex items-center justify-between gap-3 text-xs mb-1">
              <span className="truncate text-fg">{task.fileName}</span>
              <span className="shrink-0 text-fg-muted tabular-nums">
                {task.status === 'error' ? task.error : `${task.progress}%`}
              </span>
            </div>
            <ProgressBar
              value={task.progress}
              variant={task.status === 'error' ? 'danger' : 'primary'}
            />
          </div>
        ))}
      </div>
    )}
  </div>
);
