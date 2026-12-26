import React, { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/helpers/utils';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import { useEscapeKey } from '@/hooks/useEscapeKey';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Pie del modal, normalmente los botones de acción. */
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Desactiva el cierre por click en el fondo y por Escape (p. ej. durante una subida). */
  dismissible?: boolean;
  children?: React.ReactNode;
  className?: string;
  /** Id del encabezado cuando va dentro del contenido y no en `title`. */
  labelledBy?: string;
  /** Id de la descripción cuando va dentro del contenido y no en `description`. */
  describedBy?: string;
}

const sizes = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  description,
  footer,
  size = 'md',
  dismissible = true,
  children,
  className,
  labelledBy,
  describedBy,
}) => {
  const id = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  useBodyScrollLock(open);
  // Aunque no se pueda descartar, ocupa la capa de arriba: Escape no cierra lo que hay debajo
  useEscapeKey(() => dismissible && onClose(), open);
  useDialogFocus(dialogRef, open);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4 sm:p-6">
      <div
        className="absolute inset-0 bg-overlay backdrop-blur-sm animate-fade-in"
        onClick={dismissible ? onClose : undefined}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? `${id}-title` : labelledBy}
        aria-describedby={description ? `${id}-description` : describedBy}
        tabIndex={-1}
        className={cn(
          'relative w-full glass-strong rounded-2xl flex flex-col max-h-[90vh] animate-glass-in focus:outline-none',
          sizes[size],
          className
        )}
      >
        {(title || dismissible) && (
          <div className="flex items-start justify-between gap-4 p-6 pb-4 border-b border-border">
            <div className="min-w-0">
              {title && (
                <h2 id={`${id}-title`} className="text-lg font-bold text-fg tracking-tight">
                  {title}
                </h2>
              )}
              {description && (
                <p id={`${id}-description`} className="text-sm text-fg-muted mt-1">
                  {description}
                </p>
              )}
            </div>
            {dismissible && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="shrink-0 p-2.5 -m-2 rounded-lg text-fg-subtle hover:bg-surface-3 hover:text-fg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6">{children}</div>

        {footer && (
          <div className="flex items-center justify-end gap-2.5 p-6 pt-4 border-t border-border">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

export default Modal;
