import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { mediaUrl } from '@/helpers/media';

export interface ContentRowProps {
  title: string;
  description?: string;
  imageUrl?: string;
  /** Se muestra si no hay imagen. */
  icon: LucideIcon;
  badges?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  /** Envuelve el título: un botón o un enlace. */
  renderTitle: (title: string) => React.ReactNode;
}

/** Fila compacta de la vista de lista (noticias, eventos y semilleros). */
export const ContentRow: React.FC<ContentRowProps> = ({ title, description, imageUrl, icon: Icon, badges, meta, actions, renderTitle }) => (
  <li className="flex flex-col gap-4 p-4 transition-colors hover:bg-surface-2 sm:flex-row sm:items-center">
    <div className="flex min-w-0 flex-1 items-start gap-4">
      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-ceis-primary/10 text-ceis-primary sm:w-24">
        {imageUrl ? (
          <img src={mediaUrl(imageUrl)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
        ) : (
          <Icon className="h-6 w-6" aria-hidden />
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        {badges && <div className="flex flex-wrap gap-1.5">{badges}</div>}
        <h3 className="text-sm font-semibold leading-snug text-fg sm:text-base">{renderTitle(title)}</h3>
        {description && <p className="line-clamp-2 text-sm text-fg-muted">{description}</p>}
        {meta && <p className="text-xs text-fg-muted">{meta}</p>}
      </div>
    </div>
    {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
  </li>
);

export const ContentList: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">{children}</ul>
);
