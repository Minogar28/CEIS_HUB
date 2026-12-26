import React, { useId } from 'react';
import { cn, slugify } from '@/helpers/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, leftIcon, rightIcon, id, 'aria-describedby': ariaDescribedBy, ...props }, ref) => {
    const inputId = id || (label ? slugify(label) : undefined);
    const generatedId = useId();
    const noteId = `${inputId ?? generatedId}-note`;
    const describedBy = [ariaDescribedBy, error || helperText ? noteId : null].filter(Boolean).join(' ') || undefined;

    return (
      <div className="w-full space-y-1.5 text-left">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-semibold text-fg">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3.5 flex items-center pointer-events-none text-fg-subtle">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              'w-full rounded-xl bg-surface-3 border border-transparent px-3.5 py-2.5 text-sm text-fg placeholder:text-fg-subtle transition-all duration-200 focus:bg-surface focus:border-ceis-primary/40 focus:ring-4 focus:ring-ceis-primary/15 focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed',
              leftIcon && 'pl-10',
              rightIcon && 'pr-10',
              error && 'border-danger focus:border-danger focus:ring-danger/15',
              className
            )}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 flex items-center text-fg-subtle">
              {rightIcon}
            </div>
          )}
        </div>
        {error && <p id={noteId} className="text-xs text-danger font-medium">{error}</p>}
        {!error && helperText && <p id={noteId} className="text-xs text-fg-muted">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
