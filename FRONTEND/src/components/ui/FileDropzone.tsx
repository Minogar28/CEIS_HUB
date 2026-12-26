import React, { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { cn } from '@/helpers/utils';

export type FileRejectionReason = 'size' | 'type';

export interface FileDropzoneProps {
  onFiles: (files: File[]) => void;
  /** Lista para el atributo accept del input (p. ej. ".pdf,image/*"). */
  accept?: string;
  /** Lista de tipos MIME admitidos (p. ej. ACCEPTED_MIME_TYPES). */
  acceptedMimeTypes?: string[];
  multiple?: boolean;
  disabled?: boolean;
  /** Tamaño máximo por archivo en bytes. Los que excedan se descartan. */
  maxSizeBytes?: number;
  onRejected?: (files: File[], reason: FileRejectionReason) => void;
  hint?: React.ReactNode;
  className?: string;
}

function isFileTypeAccepted(file: File, acceptedMimeTypes?: string[], acceptAttribute?: string): boolean {
  if (!acceptedMimeTypes && !acceptAttribute) return true;

  // 1. Coincidencia exacta con lista MIME
  if (file.type && acceptedMimeTypes && acceptedMimeTypes.includes(file.type)) {
    return true;
  }

  // 2. Coincidencia comodín (ej: image/*)
  if (file.type && acceptedMimeTypes) {
    const isWildcardMatch = acceptedMimeTypes.some((mime) => {
      if (mime.endsWith('/*')) {
        return file.type.startsWith(mime.slice(0, -1));
      }
      return false;
    });
    if (isWildcardMatch) return true;
  }

  // 3. Fallback por extensión de archivo (esencial cuando el navegador o SO entrega file.type vacío o genérico)
  const ext = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')).toLowerCase() : '';
  if (ext && acceptAttribute) {
    const allowedExts = acceptAttribute
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter((e) => e.startsWith('.'));
    if (allowedExts.includes(ext)) return true;
  }

  return false;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  onFiles,
  accept,
  acceptedMimeTypes,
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

    // 1. Filtrar por tipo MIME o extensión válida
    const invalidTypeFiles: File[] = [];
    const validTypeFiles: File[] = [];

    files.forEach((file) => {
      if (isFileTypeAccepted(file, acceptedMimeTypes, accept)) {
        validTypeFiles.push(file);
      } else {
        invalidTypeFiles.push(file);
      }
    });

    if (invalidTypeFiles.length > 0) {
      onRejected?.(invalidTypeFiles, 'type');
    }

    // 2. Filtrar por tamaño máximo
    if (maxSizeBytes) {
      const tooBig = validTypeFiles.filter((f) => f.size > maxSizeBytes);
      const accepted = validTypeFiles.filter((f) => f.size <= maxSizeBytes);
      if (tooBig.length > 0) onRejected?.(tooBig, 'size');
      if (accepted.length > 0) onFiles(accepted);
      return;
    }

    if (validTypeFiles.length > 0) {
      onFiles(validTypeFiles);
    }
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
      <p className="text-sm text-fg-muted mt-1">
        o <span className="text-ceis-primary font-medium">haz clic para seleccionar</span>
      </p>
      {hint && <p className="text-sm text-fg-subtle mt-3">{hint}</p>}
    </div>
  );
};

export default FileDropzone;
