import React, { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FileDropzoneProps {
  onFiles: (files: File[]) => void;
  /** Lista para el atributo accept del input (p. ej. ".pdf,image/*"). */
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  /** Tamaño máximo por archivo en bytes. Los que excedan se descartan. */
  maxSizeBytes?: number;
  onRejected?: (files: File[], reason: 'size') => void;
  hint?: React.ReactNode;
  className?: string;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  onFiles,
  accept,
  multiple = true,
  disabled = false,
  maxSizeBytes,
  onRejected,
  hint,
  className,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isOver, setIsOver] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);

    if (maxSizeBytes) {
      const tooBig = files.filter((f) => f.size > maxSizeBytes);
      const accepted = files.filter((f) => f.size <= maxSizeBytes);
      if (tooBig.length) onRejected?.(tooBig, 'size');
      if (accepted.length) onFiles(accepted);
      return;
    }

    onFiles(files);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsOver(false);
        if (!disabled) handleFiles(e.dataTransfer.files);
      }}
      onClick={() => !disabled && inputRef.current?.click()}
      className={cn(
        'border-2 border-dashed rounded-2xl p-8 text-center transition-all',
        disabled
          ? 'border-border opacity-60 cursor-not-allowed'
          : 'cursor-pointer hover:border-ceis-primary/50 hover:bg-ceis-primary/5',
        isOver ? 'border-ceis-primary bg-ceis-primary/10' : 'border-border',
        className
      )}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          handleFiles(e.target.files);
          // Permite volver a seleccionar el mismo archivo
          e.target.value = '';
        }}
      />
      <div className="w-12 h-12 mx-auto rounded-2xl bg-ceis-primary/10 text-ceis-primary flex items-center justify-center mb-3">
        <UploadCloud className="w-6 h-6" />
      </div>
      <p className="text-sm font-semibold text-fg">
        Arrastra {multiple ? 'tus archivos' : 'un archivo'} aquí
      </p>
      <p className="text-xs text-fg-muted mt-1">
        o <span className="text-ceis-primary font-medium">haz clic para seleccionar</span>
      </p>
      {hint && <p className="text-xs text-fg-subtle mt-3">{hint}</p>}
    </div>
  );
};

export default FileDropzone;
