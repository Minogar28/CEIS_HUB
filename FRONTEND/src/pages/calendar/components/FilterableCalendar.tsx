import { useRestorableState } from '@/hooks/useRestorableState';
import React from 'react';
import { FilterMenu } from '@/components/ui/FilterMenu';
import { useCatalogOptions } from '@/hooks/useCatalogs';
import { ALL_EVENT_TYPES } from '@/pages/events/helpers/events';
import { ALL_NEWS_CATEGORIES } from '@/pages/news/helpers/news';
import type { CalendarKind } from '../hooks/useContentCalendar';
import { ContentCalendar } from './ContentCalendar';

const KIND_OPTIONS = [
  { value: 'all', label: 'Eventos y noticias' },
  { value: 'event', label: 'Solo eventos' },
  { value: 'news', label: 'Solo noticias' },
];

/** Eventos y noticias juntos, con sus filtros en un solo icono. */
export const FilterableCalendar: React.FC<{ linkToDetail?: boolean }> = ({ linkToDetail }) => {
  const [kind, setKind] = useRestorableState('ceis_calendar_kind', 'all');
  const [eventType, setEventType] = useRestorableState('ceis_calendar_type', 'all');
  const [category, setCategory] = useRestorableState('ceis_calendar_category', 'all');
  const typeOptions = useCatalogOptions('event_types');
  const categoryOptions = useCatalogOptions('news_categories');
  const kinds: CalendarKind[] = kind === 'all' ? ['event', 'news'] : [kind as CalendarKind];

  return (
    <ContentCalendar
      linkToDetail={linkToDetail}
      kinds={kinds}
      eventType={eventType === 'all' ? ALL_EVENT_TYPES : eventType}
      newsCategory={category === 'all' ? ALL_NEWS_CATEGORIES : category}
      actions={
        <FilterMenu
          filters={[
            { key: 'kind', label: 'Mostrar', options: KIND_OPTIONS, value: kind, onChange: setKind },
            {
              key: 'type',
              label: 'Tipo de evento',
              options: [{ value: 'all', label: 'Todos' }, ...typeOptions],
              value: eventType,
              onChange: setEventType,
            },
            {
              key: 'category',
              label: 'Categoría de noticia',
              options: [{ value: 'all', label: 'Todas' }, ...categoryOptions],
              value: category,
              onChange: setCategory,
            },
          ]}
        />
      }
    />
  );
};
