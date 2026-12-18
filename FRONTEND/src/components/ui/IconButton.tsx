import React from 'react';
import { cn } from '@/helpers/utils';
import { Button, type ButtonProps } from './Button';

export interface IconButtonProps extends Omit<ButtonProps, 'variant' | 'size' | 'leftIcon' | 'rightIcon'> {
  /** Nombre accesible; también se muestra como tooltip salvo que se pase otro title. */
  label: string;
  /** Acción destructiva (eliminar): se tiñe de rojo al pasar el cursor. */
  danger?: boolean;
}

/** Botón de solo icono para las acciones de filas y listas (editar, eliminar, copiar…). */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, danger = false, title, className, children, type = 'button', ...props }, ref) => (
    <Button
      ref={ref}
      type={type}
      variant="ghost"
      size="sm"
      aria-label={label}
      title={title ?? label}
      className={cn('p-2', danger && 'hover:text-rose-600', className)}
      {...props}
    >
      {children}
    </Button>
  )
);

IconButton.displayName = 'IconButton';

export default IconButton;
