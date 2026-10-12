import React from 'react';
import { cn } from '@/helpers/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, glass = false, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'rounded-3xl p-6 sm:p-8 transition-all duration-300',
          glass
            ? 'bg-surface/90 backdrop-blur-xl border border-white/40 dark:border-white/10 shadow-2xl shadow-slate-900/10'
            : 'bg-surface border border-border shadow-sm hover:shadow-md',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';
