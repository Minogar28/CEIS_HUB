import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Pencil, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { DEFAULT_AREA_COLOR } from '@/data/curriculum';
import type { CatalogEntry, CatalogPayload } from '@/types/catalogs.types';

interface CatalogEntryRowProps {
  entry: CatalogEntry;
  hasColor: boolean;
  canEdit: boolean;
  busy: boolean;
  isFirst: boolean;
  isLast: boolean;
  onSave: (data: CatalogPayload) => Promise<string | null>;
  onMove: (delta: -1 | 1) => void;
  onDelete: () => void;
}

const iconButton =
  'inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-surface-3 hover:text-fg focus-visible:outline-2 focus-visible:outline-ceis-primary disabled:cursor-not-allowed disabled:opacity-40';

/** Una entrada: nombre (renombrable), color si aplica, uso y orden. */
export const CatalogEntryRow: React.FC<CatalogEntryRowProps> = ({ entry, hasColor, canEdit, busy, isFirst, isLast, onSave, onMove, onDelete }) => {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(entry.name);
  const [error, setError] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() === entry.name) return setEditing(false);
    const message = await onSave({ name: name.trim() });
    setError(message);
    if (!message) setEditing(false);
  };

  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3">
      {hasColor && (
        <label className="relative h-7 w-7 shrink-0 cursor-pointer" title="Cambiar color">
          <span className="sr-only">Color de {entry.name}</span>
          <span className="block h-7 w-7 rounded-full border border-border" style={{ backgroundColor: entry.color || DEFAULT_AREA_COLOR }} aria-hidden />
          <input
            type="color"
            disabled={!canEdit || busy}
            defaultValue={entry.color || DEFAULT_AREA_COLOR}
            // Se guarda al soltar el selector, no en cada movimiento
            onBlur={(e) => e.target.value !== (entry.color || DEFAULT_AREA_COLOR) && void onSave({ color: e.target.value })}
            className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
          />
        </label>
      )}

      {editing ? (
        <form onSubmit={save} className="flex min-w-0 flex-1 items-start gap-2">
          <Input
            aria-label={`Nuevo nombre de ${entry.name}`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            error={error ?? undefined}
            autoFocus
            className="h-9"
          />
          <button type="submit" className={iconButton} aria-label="Guardar nombre" disabled={busy}>
            <Check className="h-4 w-4" />
          </button>
          <button type="button" className={iconButton} aria-label="Cancelar" onClick={() => (setEditing(false), setName(entry.name), setError(null))}>
            <X className="h-4 w-4" />
          </button>
        </form>
      ) : (
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-fg">{entry.name}</p>
          <p className="text-xs text-fg-muted">
            {entry.uses ? `En uso en ${entry.uses} ${entry.uses === 1 ? 'registro' : 'registros'}` : 'Sin uso todavía'}
          </p>
        </div>
      )}

      {canEdit && !editing && (
        <div className="flex items-center gap-1">
          <button type="button" className={iconButton} aria-label={`Subir ${entry.name}`} disabled={busy || isFirst} onClick={() => onMove(-1)}>
            <ArrowUp className="h-4 w-4" />
          </button>
          <button type="button" className={iconButton} aria-label={`Bajar ${entry.name}`} disabled={busy || isLast} onClick={() => onMove(1)}>
            <ArrowDown className="h-4 w-4" />
          </button>
          <button type="button" className={iconButton} aria-label={`Renombrar ${entry.name}`} disabled={busy} onClick={() => setEditing(true)}>
            <Pencil className="h-4 w-4" />
          </button>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Eliminar ${entry.name}`}
            title={entry.uses ? 'Está en uso: cambia esos registros o renómbrala' : undefined}
            disabled={busy || Boolean(entry.uses)}
            onClick={onDelete}
            className="text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-500/10"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )}
    </li>
  );
};
