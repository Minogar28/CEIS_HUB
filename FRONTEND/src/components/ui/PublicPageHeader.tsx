import React from 'react';
import { cn } from '@/helpers/utils';
import { Skeleton } from './Skeleton';

export interface PublicPageHeaderProps {
  /** `undefined` mientras llega el contenido de la BD: se muestra su esqueleto. */
  title?: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

/** Encabezado común de las páginas públicas: el título habla solo, sin etiquetas encima. */
export const PublicPageHeader: React.FC<PublicPageHeaderProps> = ({ title, description, actions, className }) => (
  <header className={cn('flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
    <div className="space-y-2.5 max-w-2xl">
      {title === undefined ? (
        <div aria-hidden className="space-y-3">
          <Skeleton className="h-10 w-72 max-w-full rounded-xl" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
      ) : (
        title && <h1 className="text-3xl sm:text-4xl font-bold text-fg tracking-[-0.025em] text-balance">{title}</h1>
      )}
      {description && <p className="text-fg-muted text-sm sm:text-base leading-relaxed text-pretty">{description}</p>}
    </div>
    {actions && <div className="shrink-0">{actions}</div>}
  </header>
);

export default PublicPageHeader;
