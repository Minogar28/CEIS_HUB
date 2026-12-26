import { FROM_LIST } from '@/hooks/useContentDetail';
import { Link } from 'react-router-dom';
import React from 'react';
import { CalendarDays, Newspaper } from 'lucide-react';
import type { CalendarItem } from '@/helpers/calendar';
import { cn } from '@/helpers/utils';

export interface CalendarEntryProps {
  item: CalendarItem;
  onOpen: (item: CalendarItem) => void;
  /** Dirección del detalle; sin ella se abre con `onOpen` (calendario del panel). */
  to?: string;
  /** Una línea, para las celdas del mes. */
  compact?: boolean;
}

const LABEL = { event: 'Evento', news: 'Noticia' };

/** Entrada del calendario: el icono (no solo el color) distingue eventos de noticias. */
export const CalendarEntry: React.FC<CalendarEntryProps> = ({ item, onOpen, to, compact = false }) => {
  const Icon = item.kind === 'event' ? CalendarDays : Newspaper;
  const shared = {
    title: item.title,
    'aria-label': `${LABEL[item.kind]}: ${item.title}`,
    className: cn(
      'flex w-full items-start gap-1.5 rounded-lg text-left text-xs font-medium text-fg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ceis-primary/50',
      compact ? 'px-1.5 py-1' : 'p-2.5 text-sm',
      item.kind === 'event' ? 'bg-ceis-primary/12 hover:bg-ceis-primary/20' : 'bg-ceis-accent/12 hover:bg-ceis-accent/20'
    ),
  };
  const content = (
    <>
      <Icon className={cn('mt-px h-3.5 w-3.5 shrink-0', item.kind === 'event' ? 'text-ceis-primary' : 'text-ceis-accent')} aria-hidden />
      <span className="min-w-0 flex-1">
        <span className={compact ? 'block truncate' : 'line-clamp-3'}>{item.title}</span>
        {!compact && item.detail && <span className="mt-0.5 block font-normal text-fg-muted">{item.detail}</span>}
      </span>
    </>
  );
  return to ? (
    <Link to={to} state={FROM_LIST} {...shared}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={() => onOpen(item)} {...shared}>
      {content}
    </button>
  );
};
