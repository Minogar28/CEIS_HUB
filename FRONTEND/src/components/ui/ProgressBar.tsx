import React from 'react';
import { cn } from '@/helpers/utils';

export interface ProgressBarProps {
  /** 0-100 */
  value: number;
  variant?: 'primary' | 'success' | 'danger';
  className?: string;
}

const variants = {
  primary: 'bg-gradient-to-r from-ceis-primary to-ceis-accent',
  success: 'bg-emerald-500',
  danger: 'bg-rose-500',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  variant = 'primary',
  className,
}) => (
  <div
    role="progressbar"
    aria-valuenow={Math.round(value)}
    aria-valuemin={0}
    aria-valuemax={100}
    className={cn('w-full h-1.5 rounded-full bg-surface-3 overflow-hidden', className)}
  >
    <div
      className={cn('h-full rounded-full transition-[width] duration-300', variants[variant])}
      style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
    />
  </div>
);

export default ProgressBar;
