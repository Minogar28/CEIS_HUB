import React, { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn, slugify } from '@/helpers/utils';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  label?: string;
  error?: string;
  helperText?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, helperText, options, placeholder, id, 'aria-describedby': ariaDescribedBy, ...props }, ref) => {
    const selectId = id || (label ? slugify(label) : undefined);
    const generatedId = useId();
    const noteId = `${selectId ?? generatedId}-note`;
    const describedBy = [ariaDescribedBy, error || helperText ? noteId : null].filter(Boolean).join(' ') || undefined;

    return (
      <div className="w-full space-y-1.5 text-left">
        {label && (
          <label htmlFor={selectId} className="block text-xs font-semibold text-fg">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          <select
            ref={ref}
            id={selectId}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              'w-full appearance-none rounded-xl bg-surface-3 border border-transparent px-3.5 py-2.5 pr-10 text-sm text-fg transition-all duration-200 focus:bg-surface focus:border-ceis-primary/40 focus:ring-4 focus:ring-ceis-primary/15 focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer',
              error && 'border-danger focus:border-danger focus:ring-danger/15',
              className
            )}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3.5 w-4 h-4 text-fg-subtle pointer-events-none" />
        </div>
        {error && <p id={noteId} className="text-xs text-danger font-medium">{error}</p>}
        {!error && helperText && <p id={noteId} className="text-xs text-fg-muted">{helperText}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';
