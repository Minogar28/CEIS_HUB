import React, { useRef, useState } from 'react';
import { Ban, ImagePlus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { BUILTIN_MASCOTS, MAX_MASCOT_GIFS, NO_MASCOT } from '@/config/mascots';
import { ApiError } from '@/helpers/apiError';
import { mediaUrl } from '@/helpers/media';
import { cn, formatBytes } from '@/helpers/utils';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { setSiteMascot } from '@/hooks/useSiteMascot';
import { uploadAnimation } from '@/services/media.service';
import { getMascot, updateMascot } from '@/services/site.service';
import { MAX_IMAGE_BYTES } from '@/types/media.types';
import type { SiteMascot } from '@/types/site.types';

const Option: React.FC<{
  value: string;
  name: string;
  checked: boolean;
  onSelect: (value: string) => void;
  onRemove?: () => void;
  children: React.ReactNode;
}> = ({ value, name, checked, onSelect, onRemove, children }) => (
  <div className="relative">
    <label
      className={cn(
        'flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border transition-colors',
        'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ceis-primary',
        checked ? 'border-ceis-primary ring-1 ring-ceis-primary' : 'border-border hover:border-ceis-primary/50'
      )}
    >
      {/* Fondo claro fijo: así se ve en la barra y el gato negro no se pierde en modo oscuro */}
      <span className="flex h-28 items-end justify-center bg-slate-100 p-2 text-slate-500">{children}</span>
      <span className="flex items-center gap-2 p-3 text-sm font-medium text-fg">
        <input type="radio" name="site-mascot" value={value} checked={checked} onChange={() => onSelect(value)} className="accent-ceis-primary" />
        <span className="min-w-0 truncate" title={name}>{name}</span>
      </span>
    </label>
    {onRemove && (
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Quitar ${name}`}
        className="absolute top-2 right-2 cursor-pointer rounded-lg bg-white/90 p-2 text-slate-600 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-ceis-primary"
      >
        <Trash2 className="h-4 w-4" aria-hidden />
      </button>
    )}
  </div>
);

/** Animación junto al logo: se elige una incluida o un GIF propio, y se guarda todo junto. */
export const MascotEditor: React.FC = () => {
  const { data, isLoading, reload } = useAsyncResource(getMascot, []);
  // null = sin tocar
  const [draft, setDraft] = useState<SiteMascot | null>(null);
  const [saved, setSaved] = useState<SiteMascot | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const value = draft ?? saved ?? data;

  if (isLoading && !value) return <Skeleton className="h-40 rounded-xl" />;
  if (!value) {
    return (
      <div className="rounded-xl bg-surface-2 p-4 text-sm text-fg-muted">
        No se pudo cargar la animación.{' '}
        <button type="button" onClick={reload} className="cursor-pointer font-semibold text-ceis-primary underline">
          Reintentar
        </button>
      </div>
    );
  }

  const busy = saving || progress !== null;
  const select = (selected: string) => setDraft({ ...value, selected });
  const remove = (image: string) =>
    setDraft({ selected: value.selected === image ? 'gato' : value.selected, gifs: value.gifs.filter((g) => g.image !== image) });

  const upload = async (file?: File) => {
    if (inputRef.current) inputRef.current.value = '';
    if (!file) return;
    if (file.type !== 'image/gif') return void toast.error('Usa un archivo GIF.');
    if (file.size > MAX_IMAGE_BYTES) return void toast.error(`El GIF supera el máximo de ${formatBytes(MAX_IMAGE_BYTES)}.`);
    setProgress(0);
    try {
      const { url, name } = await uploadAnimation(file, setProgress);
      // Sobre lo último: pudo elegirse otra opción mientras subía
      setDraft((current) => ({ selected: url, gifs: [...(current ?? value).gifs, { image: url, name }] }));
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'No se pudo subir el GIF');
    } finally {
      setProgress(null);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const next = await updateMascot(value);
      setSaved(next);
      setDraft(null);
      setSiteMascot(next);
      toast.success('Animación guardada');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'No se pudo guardar la animación');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <fieldset disabled={busy}>
        <legend className="sr-only">Animación que se muestra</legend>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {Object.entries(BUILTIN_MASCOTS).map(([key, mascot]) => (
            <Option key={key} value={key} name={mascot.name} checked={value.selected === key} onSelect={select}>
              {/* Imagen fija: el GIF pasa varios segundos con el gato escondido */}
              <img src={mascot.still} alt="" className="[image-rendering:pixelated]" />
            </Option>
          ))}
          {value.gifs.map((gif) => (
            <Option
              key={gif.image}
              value={gif.image}
              name={gif.name}
              checked={value.selected === gif.image}
              onSelect={select}
              onRemove={() => remove(gif.image)}
            >
              <img src={mediaUrl(gif.image)} alt="" className="max-h-full max-w-full object-contain" />
            </Option>
          ))}
          <Option value={NO_MASCOT} name="Ninguna" checked={value.selected === NO_MASCOT} onSelect={select}>
            <Ban className="m-auto h-8 w-8" aria-hidden />
          </Option>
        </div>
      </fieldset>

      <p className="text-sm text-fg-muted">
        GIF de máximo {formatBytes(MAX_IMAGE_BYTES)}, mejor con fondo transparente. Se ajusta a 76 px de alto. Puedes guardar hasta {MAX_MASCOT_GIFS}.
      </p>

      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          className="mr-auto"
          leftIcon={<ImagePlus className="h-4 w-4" />}
          onClick={() => inputRef.current?.click()}
          isLoading={progress !== null}
          disabled={busy || value.gifs.length >= MAX_MASCOT_GIFS}
        >
          {progress === null ? 'Subir GIF' : `Subiendo… ${progress}%`}
        </Button>
        {draft && (
          <Button type="button" variant="ghost" onClick={() => setDraft(null)} disabled={busy}>
            Descartar cambios
          </Button>
        )}
        <Button type="button" onClick={save} isLoading={saving} disabled={!draft || busy}>
          Guardar animación
        </Button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".gif,image/gif"
        aria-label="Subir GIF"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => void upload(e.target.files?.[0])}
      />
    </div>
  );
};
