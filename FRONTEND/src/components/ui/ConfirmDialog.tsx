import React, { useId } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  isLoading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'danger',
  isLoading = false,
}) => {
  const id = useId();
  // Al confirmar algo destructivo, Enter por inercia debe cancelar
  const initialFocus = variant === 'danger' ? 'cancel' : 'confirm';
  return (
  <Modal
    open={open}
    onClose={onClose}
    size="sm"
    dismissible={!isLoading}
    labelledBy={`${id}-title`}
    describedBy={`${id}-message`}
    footer={
      <>
        <Button variant="ghost" size="sm" onClick={onClose} disabled={isLoading} data-autofocus={initialFocus === 'cancel' || undefined}>
          {cancelLabel}
        </Button>
        <Button variant={variant} size="sm" onClick={onConfirm} isLoading={isLoading} data-autofocus={initialFocus === 'confirm' || undefined}>
          {confirmLabel}
        </Button>
      </>
    }
  >
    <div className="flex gap-4">
      <div
        className={
          variant === 'danger'
            ? 'shrink-0 w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center'
            : 'shrink-0 w-10 h-10 rounded-xl bg-ceis-primary/10 text-ceis-primary flex items-center justify-center'
        }
      >
        <AlertTriangle className="w-5 h-5" />
      </div>
      <div>
        <h2 id={`${id}-title`} className="text-base font-bold text-fg">{title}</h2>
        <div id={`${id}-message`} className="text-sm text-fg-muted mt-1.5 leading-relaxed">{message}</div>
      </div>
    </div>
  </Modal>
  );
};

export default ConfirmDialog;
