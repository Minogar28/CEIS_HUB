import React, { useId, useRef, useState } from 'react';
import { ImagePlus, Loader2, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { ApiError } from '@/helpers/apiError';
import { mediaUrl } from '@/helpers/media';
import { cn, formatBytes } from '@/helpers/utils';
import { uploadImage } from '@/services/media.service';
import { IMAGE_ACCEPT, IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from '@/types/media.types';

export interface ImageUploadFieldProps {
  label: string;
  /** URL guardada (`/api/files/:id` o externa). Vacío = sin imagen. */
  value: string;
  onChange: (url: string) => void;
  /** avatar = foto de perfil circular; logo = cuadro con la imagen completa; cover = portada 16:9. */
  variant?: 'avatar' | 'logo' | 'cover';
  /** Nombre para las iniciales del respaldo (avatar/logo). */
  name?: string;
  hint?: string;
  /** Sustituye la subida estándar (p. ej. la foto de perfil, que no exige permisos de contenido). */
  uploader?: (file: File, onProgress: (percent: number) => void) => Promise<{ url: string }>;
  error?: string;
  disabled?: boolean;
}

/**
 * Campo de foto: sube al elegir o soltar el archivo y entrega la URL al formulario.
 * La foto anterior la libera el backend al guardar el registro.
 */
export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  onChange,
  variant = 'avatar',
  name,
  hint,
  uploader = uploadImage,
  error,
  disabled = false,
}) => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const isUploading = progress !== null;

  const handleFile = async (file?: File) => {
    if (!file) return;
    if (file.type && !IMAGE_MIME_TYPES.includes(file.type)) {
      toast.error('Usa una imagen PNG, JPG o WebP.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error(`La imagen supera el máximo de ${formatBytes(MAX_IMAGE_BYTES)}.`);
      return;
    }
    setProgress(0);
    try {
      const uploaded = await uploader(file, setProgress);
      onChange(uploaded.url);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'No se pudo subir la imagen');
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const openPicker = () => inputRef.current?.click();
  const dropHandlers = {
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      if (!disabled && !isUploading) setIsDragging(true);
    },
    onDragLeave: () => setIsDragging(false),
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (!disabled && !isUploading) void handleFile(e.dataTransfer.files[0]);
    },
  };

  const preview =
    variant === 'cover' ? (
      <button
        type="button"
        onClick={openPicker}
        disabled={disabled || isUploading}
        aria-label={value ? 'Cambiar imagen de portada' : 'Subir imagen de portada'}
        className={cn(
          'group relative w-full aspect-[16/7] overflow-hidden rounded-2xl border border-dashed transition-colors cursor-pointer',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ceis-primary/40',
          isDragging ? 'border-ceis-primary bg-ceis-primary/5' : 'border-border-strong bg-surface-2 hover:border-ceis-primary/60',
          value && 'border-solid border-border'
        )}
        {...dropHandlers}
      >
        {value ? (
          <img src={mediaUrl(value)} alt="" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-fg-muted">
            <ImagePlus className="w-6 h-6" />
            <span className="text-sm font-medium">Arrastra una imagen o haz clic para elegirla</span>
          </span>
        )}
        {isUploading && (
          <span className="absolute inset-0 flex items-center justify-center bg-surface/70 backdrop-blur-sm text-sm font-medium text-fg">
            <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Subiendo… {progress}%
          </span>
        )}
      </button>
    ) : (
      <button
        type="button"
        onClick={openPicker}
        disabled={disabled || isUploading}
        className={cn(
          'relative shrink-0 rounded-full cursor-pointer transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ceis-primary/40',
          variant === 'logo' && 'rounded-2xl',
          isDragging && 'ring-2 ring-ceis-primary ring-offset-2 ring-offset-surface'
        )}
        {...dropHandlers}
      >
        {/* Las iniciales no son parte del nombre del botón */}
        <span className="sr-only">{value ? `Cambiar ${label.toLowerCase()}` : `Subir ${label.toLowerCase()}`}</span>
        <span aria-hidden className="contents">
          <Avatar name={name} src={value} size="xl" shape={variant === 'logo' ? 'rounded' : 'circle'} />
        </span>
        {isUploading && (
          <span
            className={cn(
              'absolute inset-0 flex items-center justify-center bg-surface/70 backdrop-blur-sm text-xs font-semibold text-fg',
              variant === 'logo' ? 'rounded-2xl' : 'rounded-full'
            )}
          >
            {progress}%
          </span>
        )}
      </button>
    );

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-sm font-medium text-fg">
        {label}
      </label>
      <div className={cn(variant === 'cover' ? 'space-y-3' : 'flex items-center gap-4')}>
        {preview}
        <div className={cn('flex flex-wrap items-center gap-2', variant !== 'cover' && 'flex-col items-start')}>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={openPicker}
              disabled={disabled || isUploading}
              leftIcon={value ? <RefreshCw className="w-4 h-4" /> : <ImagePlus className="w-4 h-4" />}
            >
              {value ? 'Cambiar' : 'Subir imagen'}
            </Button>
            {value && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onChange('')}
                disabled={disabled || isUploading}
                leftIcon={<Trash2 className="w-4 h-4" />}
                className="hover:text-rose-600"
              >
                Quitar
              </Button>
            )}
          </div>
          <p className="text-sm text-fg-muted">{hint ?? `PNG, JPG o WebP. Máximo ${formatBytes(MAX_IMAGE_BYTES)}.`}</p>
        </div>
      </div>
      {error && <p role="alert" className="text-xs font-medium text-danger">{error}</p>}
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={IMAGE_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />
    </div>
  );
};

export default ImageUploadField;
