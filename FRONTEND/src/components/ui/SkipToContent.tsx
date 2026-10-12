import React from 'react';
import { cn } from '@/helpers/utils';

export interface SkipToContentProps {
  targetId?: string;
  label?: string;
  className?: string;
}

export const SkipToContent: React.FC<SkipToContentProps> = ({
  targetId = 'main-content',
  label = 'Saltar al contenido principal',
  className,
}) => {
  return (
    <a
      href={`#${targetId}`}
      className={cn(
        'sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:px-4 focus:py-2.5 focus:bg-surface focus:text-fg focus:font-semibold focus:text-sm focus:border focus:border-border focus:rounded-xl focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-ceis-primary transition-all',
        className
      )}
    >
      {label}
    </a>
  );
};

export default SkipToContent;
