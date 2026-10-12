import React from 'react';
import { cn } from '@/helpers/utils';

export const Skeleton: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  ...props
}) => <div className={cn('animate-pulse rounded-lg bg-surface-3', className)} {...props} />;

export default Skeleton;
