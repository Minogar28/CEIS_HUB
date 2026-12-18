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
          'rounded-2xl p-6 sm:p-8 transition-[box-shadow,border-color,transform] duration-200',
          glass
            ? 'glass-strong'
            : 'bg-surface border border-border shadow-[0_1px_2px_rgb(15_23_42/0.04)]',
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
