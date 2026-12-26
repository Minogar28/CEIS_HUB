import React, { useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ApiError } from '@/helpers/apiError';
import { mediaUrl } from '@/helpers/media';
import { cn, formatBytes } from '@/helpers/utils';
import { uploadImage } from '@/services/media.service';
import { IMAGE_ACCEPT, IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from '@/types/media.types';

export interface GalleryPhoto {
  image: string;
  caption: string;
}

export interface MultiImageFieldProps {
  label: string;
  value: GalleryPhoto[];
  onChange: (photos: GalleryPhoto[]) => void;
  max: number;
  /** Muestra un campo de pie de foto por imagen. */
  withCaptions?: boolean;
  hint?: string;
  error?: string;
}

const iconButton =
  'inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-surface/90 text-fg shadow-sm hover:bg-surface focus-visible:outline-2 focus-visible:outline-ceis-primary disabled:cursor-not-allowed disabled:opacity-40';

/**
 * Varias fotos: se eligen o sueltan muchas a la vez, se suben una por una y se pueden ordenar y
 * quitar. Las que se quitan las libera el backend al guardar.
 */
export const MultiImageField: React.FC<MultiImageFieldProps> = ({ label, value, onChange, max, withCaptions = false, hint, error }) => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const free = max - value.length;

  const addFiles = async (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (!files.length) return;
    const valid = files.filter((f) => {
      if (f.type && !IMAGE_MIME_TYPES.includes(f.type)) return toast.error(`${f.name}: usa PNG, JPG o WebP.`), false;
      if (f.size > MAX_IMAGE_BYTES) return toast.error(`${f.name} supera ${formatBytes(MAX_IMAGE_BYTES)}.`), false;
      return true;
    });
    if (valid.length > free) toast.warning(`Solo caben ${free} foto(s) más; se suben las primeras.`);
    const batch = valid.slice(0, Math.max(0, free));
    if (!batch.length) return;

    setPending(batch.length);
    const uploaded: GalleryPhoto[] = [];
    for (const file of batch) {
      try {
        uploaded.push({ image: (await uploadImage(file)).url, caption: '' });
      } catch (err) {
        toast.error(err instanceof ApiError ? err.message : `No se pudo subir ${file.name}`);
      }
      setPending((n) => n - 1);
    }
    onChange([...value, ...uploaded]);
    if (inputRef.current) inputRef.current.value = '';
  };

  const move = (from: number, to: number) => {
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={inputId} className="text-sm font-medium text-fg">
          {label}
        </label>
        <span className="text-xs text-fg-muted tabular-nums">
          {value.length} / {max}
        </span>
      </div>

      {value.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {value.map((photo, i) => (
            <li key={`${photo.image}-${i}`} className="space-y-1.5">
              <div className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-surface-2">
                <img src={mediaUrl(photo.image)} alt={photo.caption || `Foto ${i + 1}`} className="h-full w-full object-cover" />
                <div className="absolute inset-x-1.5 top-1.5 flex justify-between">
                  <div className="flex gap-1">
                    <button type="button" className={iconButton} aria-label={`Mover la foto ${i + 1} antes`} disabled={i === 0} onClick={() => move(i, i - 1)}>
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      className={iconButton}
                      aria-label={`Mover la foto ${i + 1} después`}
                      disabled={i === value.length - 1}
                      onClick={() => move(i, i + 1)}
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    className={cn(iconButton, 'text-red-700 dark:text-red-300')}
                    aria-label={`Quitar la foto ${i + 1}`}
                    onClick={() => onChange(value.filter((_, j) => j !== i))}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              {withCaptions && (
                <input
                  aria-label={`Pie de la foto ${i + 1}`}
                  placeholder="Pie de foto (opcional)"
                  maxLength={160}
                  value={photo.caption}
                  onChange={(e) => onChange(value.map((p, j) => (j === i ? { ...p, caption: e.target.value } : p)))}
                  className="h-9 w-full rounded-lg border border-border bg-surface-3 px-2.5 text-sm text-fg placeholder:text-fg-subtle focus:bg-surface focus:outline-none focus:ring-4 focus:ring-ceis-primary/15"
                />
              )}
            </li>
          ))}
        </ul>
      )}

      {free > 0 && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={pending > 0}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void addFiles(e.dataTransfer.files);
          }}
          className={cn(
            'flex w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed px-4 py-6 text-fg-muted transition-colors',
            'focus-visible:outline-2 focus-visible:outline-ceis-primary disabled:cursor-wait',
            isDragging ? 'border-ceis-primary bg-ceis-primary/5' : 'border-border-strong bg-surface-2 hover:border-ceis-primary/60'
          )}
        >
          {pending > 0 ? (
            <span className="flex items-center gap-2 text-sm font-medium text-fg">
              <Loader2 className="h-4 w-4 animate-spin" /> Subiendo {pending} foto(s)…
            </span>
          ) : (
            <>
              <ImagePlus className="h-6 w-6" />
              <span className="text-sm font-medium">Arrastra varias fotos o haz clic para elegirlas</span>
            </>
          )}
        </button>
      )}
      <input
        id={inputId}
        ref={inputRef}
        type="file"
        multiple
        accept={IMAGE_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => void addFiles(e.target.files)}
      />
      {hint && !error && <p className="text-sm text-fg-muted">{hint}</p>}
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
};
