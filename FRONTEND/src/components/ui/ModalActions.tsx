import React from 'react';
import { Button, type ButtonProps } from './Button';

export interface ModalActionsProps {
  onCancel: () => void;
  /** Sin onConfirm el botón principal envía el formulario (type="submit"). */
  onConfirm?: () => void;
  /** Texto del botón principal: "Guardar cambios", "Crear pensum"… */
  confirmLabel: React.ReactNode;
  cancelLabel?: string;
  /** Mientras se envía: el principal muestra el spinner y Cancelar se deshabilita. */
  busy?: boolean;
  confirmDisabled?: boolean;
  confirmVariant?: ButtonProps['variant'];
  confirmLeftIcon?: React.ReactNode;
  confirmRightIcon?: React.ReactNode;
  /** id del formulario que envía el botón principal cuando está fuera de él (pie del modal). */
  form?: string;
}

/** Pie estándar de los formularios en modal: Cancelar y la acción principal. */
export const ModalActions: React.FC<ModalActionsProps> = ({
  onCancel,
  onConfirm,
  confirmLabel,
  cancelLabel = 'Cancelar',
  busy = false,
  confirmDisabled = false,
  confirmVariant = 'primary',
  confirmLeftIcon,
  confirmRightIcon,
  form,
}) => (
  <>
    <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={busy}>
      {cancelLabel}
    </Button>
    <Button
      type={onConfirm ? 'button' : 'submit'}
      form={form}
      variant={confirmVariant}
      size="sm"
      onClick={onConfirm}
      isLoading={busy}
      disabled={confirmDisabled}
      leftIcon={confirmLeftIcon}
      rightIcon={confirmRightIcon}
    >
      {confirmLabel}
    </Button>
  </>
);

export default ModalActions;
