import React from 'react';
import { toast } from 'sonner';
import { FileDropzone } from '@/components/ui/FileDropzone';
import { Modal } from '@/components/ui/Modal';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Select } from '@/components/ui/Select';
import { formatBytes } from '@/helpers/utils';
import { ACCEPT_ATTRIBUTE, ACCEPTED_MIME_TYPES, MAX_UPLOAD_BYTES, type DocumentCategory } from '@/types/documents.types';
import type { DocumentsState } from './types';

export interface UploadModalProps {
  doc: DocumentsState;
  categoryOptions: { value: string; label: string }[];
  open: boolean;
  onClose: () => void;
}

/** Categoría y zona para soltar archivos. Al elegirlos se cierra: el progreso sigue en la página. */
export const UploadModal: React.FC<UploadModalProps> = ({ doc, categoryOptions, open, onClose }) => (
  <Modal open={open} onClose={onClose} title="Subir archivos" description={`Se guardan en ${doc.currentFolderName}.`} size="lg">
    <div className="space-y-4">
      <div className="sm:max-w-64">
        <Select
          label="Categoría"
          options={[{ value: '', label: 'Sin categoría' }, ...categoryOptions]}
          value={doc.uploadCategory}
          onChange={(e) => doc.setUploadCategory(e.target.value as DocumentCategory)}
        />
      </div>
      <FileDropzone
        onFiles={(files) => {
          onClose();
          void doc.uploadFiles(files);
        }}
        accept={ACCEPT_ATTRIBUTE}
        acceptedMimeTypes={ACCEPTED_MIME_TYPES}
        maxSizeBytes={MAX_UPLOAD_BYTES}
        onRejected={(rejected, reason) => {
          if (reason === 'size') {
            toast.error(`${rejected.length} archivo(s) superan el máximo de ${formatBytes(MAX_UPLOAD_BYTES)}`);
          } else if (reason === 'type') {
            toast.error(`${rejected.length} archivo(s) tienen un formato no permitido. Consulta los formatos admitidos.`);
          }
        }}
        hint={`PDF, Office, imágenes, TXT, CSV o ZIP · máximo ${formatBytes(MAX_UPLOAD_BYTES)} por archivo`}
      />
    </div>
  </Modal>
);

/** Subidas en curso o con error; no ocupa espacio cuando no hay ninguna. */
export const UploadProgress: React.FC<{ doc: DocumentsState }> = ({ doc }) =>
  doc.activeUploads.length === 0 ? null : (
    <div className="mb-4 bg-surface border border-border rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-fg-muted">Subidas en curso</h3>
        <button type="button" onClick={() => doc.setUploads([])} className="text-xs text-fg-muted hover:text-fg cursor-pointer">
          Limpiar
        </button>
      </div>
      {doc.activeUploads.map((task) => (
        <div key={task.id}>
          <div className="flex items-center justify-between gap-3 text-xs mb-1">
            <span className="truncate text-fg">{task.fileName}</span>
            <span className="shrink-0 text-fg-muted tabular-nums">{task.status === 'error' ? task.error : `${task.progress}%`}</span>
          </div>
          <ProgressBar value={task.progress} variant={task.status === 'error' ? 'danger' : 'primary'} />
        </div>
      ))}
    </div>
  );
