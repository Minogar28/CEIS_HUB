import React from 'react';
import { attachmentLabel } from '@/helpers/media';
import { AttachmentTypeIcon } from './AttachmentTypeIcon';
import { formatBytes } from '@/helpers/utils';

export interface AttachmentRowProps {
  name: string;
  mimeType: string;
  size: number;
  actions?: React.ReactNode;
  /** Texto secundario extra (p. ej. "Se subirá al guardar"). */
  note?: string;
}

/** Fila de un adjunto: ícono por tipo, nombre, tipo · tamaño y acciones. */
export const AttachmentRow: React.FC<AttachmentRowProps> = ({ name, mimeType, size, actions, note }) => {
  return (
    <li className="flex items-center gap-3 rounded-xl border border-border bg-surface px-3 py-2.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ceis-primary/10 text-ceis-primary dark:text-ceis-secondary">
        <AttachmentTypeIcon mimeType={mimeType} className="h-4.5 w-4.5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-fg" title={name}>
          {name}
        </span>
        <span className="block text-sm text-fg-muted tabular-nums">
          {attachmentLabel(mimeType)} · {formatBytes(size)}
          {note ? ` · ${note}` : ''}
        </span>
      </span>
      {actions && <span className="flex shrink-0 items-center gap-1">{actions}</span>}
    </li>
  );
};

export default AttachmentRow;
