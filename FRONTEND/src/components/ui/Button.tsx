import React from 'react';
import { cn } from '@/helpers/utils';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98] cursor-pointer focus:ring-offset-surface';

    const variants = {
      primary:
        // Un solo color (sin degradado): turquesa de la marca algo más oscuro para 5:1 con el texto blanco
        'bg-ceis-primary-strong hover:bg-ceis-primary-deep text-white shadow-md hover:shadow-lg focus:ring-ceis-primary/40',
      secondary:
        'bg-surface-3 text-fg hover:brightness-95 dark:hover:brightness-125 focus:ring-border-strong',
      outline:
        'border-2 border-border bg-transparent hover:bg-surface-3 text-fg focus:ring-border-strong',
      ghost:
        'bg-transparent hover:bg-surface-3 text-fg-muted hover:text-fg focus:ring-border-strong',
      danger:
        'bg-rose-600 hover:bg-rose-700 text-white shadow-md focus:ring-rose-500',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-xs gap-1.5',
      md: 'px-4 py-2.5 text-sm gap-2',
      lg: 'px-6 py-3 text-base gap-2.5',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
        {!isLoading && leftIcon && <span className="shrink-0">{leftIcon}</span>}
        <span>{children}</span>
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
