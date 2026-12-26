import React from 'react';
import { Inbox } from 'lucide-react';
import { cn } from '@/helpers/utils';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className,
}) => (
  <div className={cn('flex flex-col items-center justify-center text-center py-14 px-6', className)}>
    <div className="w-14 h-14 rounded-2xl bg-surface-3 text-fg-subtle flex items-center justify-center mb-4">
      {icon ?? <Inbox className="w-6 h-6" />}
    </div>
    <p className="text-base font-bold text-fg">{title}</p>
    {description && (
      <p className="text-sm text-fg-muted mt-1.5 max-w-sm leading-relaxed">{description}</p>
    )}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default EmptyState;
