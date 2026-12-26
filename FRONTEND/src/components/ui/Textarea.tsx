import React, { useId } from 'react';
import { cn, slugify } from '@/helpers/utils';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  /** Muestra un contador usando el maxLength del textarea. */
  showCount?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, helperText, showCount, id, maxLength, value, 'aria-describedby': ariaDescribedBy, ...props }, ref) => {
    const textareaId = id || (label ? slugify(label) : undefined);
    const generatedId = useId();
    const noteId = `${textareaId ?? generatedId}-note`;
    const describedBy = [ariaDescribedBy, error || helperText ? noteId : null].filter(Boolean).join(' ') || undefined;
    const length = typeof value === 'string' ? value.length : 0;

    return (
      <div className="w-full space-y-1.5 text-left">
        {label && (
          <label htmlFor={textareaId} className="block text-xs font-semibold text-fg">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
          maxLength={maxLength}
          value={value}
          className={cn(
            'w-full rounded-xl bg-surface-3 border border-transparent px-3.5 py-2.5 text-sm text-fg placeholder:text-fg-subtle transition-all duration-200 focus:bg-surface focus:border-ceis-primary/40 focus:ring-4 focus:ring-ceis-primary/15 focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed resize-y min-h-24',
            error && 'border-danger focus:border-danger focus:ring-danger/15',
            className
          )}
          {...props}
        />
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            {error && <p id={noteId} className="text-xs text-danger font-medium">{error}</p>}
            {!error && helperText && <p id={noteId} className="text-xs text-fg-muted">{helperText}</p>}
          </div>
          {showCount && maxLength && (
            <span className="text-xs text-fg-subtle shrink-0 tabular-nums">
              {length}/{maxLength}
            </span>
          )}
        </div>
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
