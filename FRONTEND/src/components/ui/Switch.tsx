import React from 'react';
import { cn } from '@/helpers/utils';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className,
}) => (
  <label
    className={cn(
      'flex items-start gap-3',
      disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer',
      className
    )}
  >
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={cn(
        'relative shrink-0 w-10 h-6 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-ceis-primary/40 focus:ring-offset-2 focus:ring-offset-surface',
        checked ? 'bg-ceis-primary' : 'bg-border-strong',
        !disabled && 'cursor-pointer'
      )}
    >
      <span
        className={cn(
          'absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200',
          checked && 'translate-x-4'
        )}
      />
    </button>
    {(label || description) && (
      <span className="min-w-0">
        {label && <span className="block text-sm font-medium text-fg">{label}</span>}
        {description && <span className="block text-xs text-fg-muted mt-0.5">{description}</span>}
      </span>
    )}
  </label>
);

export default Switch;
