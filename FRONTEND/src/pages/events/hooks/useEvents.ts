import { useEffect, useState } from 'react';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { listEvents, type ListEventsParams } from '@/services/event.service';
import type { AcademicEvent, EventType } from '@/types/events.types';
import { ALL_EVENT_TYPES, type EventTab } from '../helpers/events';
import { useEventRegistration } from './useEventRegistration';

export const EVENTS_PAGE_SIZE = 9;

/** Total de una pestaña sin traer sus eventos: basta con pedir uno y leer `total`. */
const countTab = (tab: EventTab, type?: string) => listEvents({ tab, type, limit: 1 }).then((r) => r.total);

/**
 * Pestañas, filtros, detalle e inscripción de la página de eventos. La pestaña, el tipo y la
 * página viajan al servidor: con muchos eventos no se pierde ninguno.
 */
export function useEvents() {
  const [activeTab, setActiveTab] = useState<EventTab>('upcoming');
  const [selectedType, setSelectedType] = useState<EventType>(ALL_EVENT_TYPES);
  const [viewingEvent, setViewingEvent] = useState<AcademicEvent | null>(null);
  const type = selectedType === ALL_EVENT_TYPES ? undefined : selectedType;

  const list = usePaginatedList<AcademicEvent, ListEventsParams>(listEvents, { tab: 'upcoming', limit: EVENTS_PAGE_SIZE });
  const { setParams } = list;
  useEffect(() => {
    setParams({ tab: activeTab, type });
  }, [activeTab, type, setParams]);

  const counts = useAsyncResource(() => Promise.all([countTab('upcoming', type), countTab('past', type)]), [type, list.total]);
  const reload = () => {
    list.refresh();
    counts.reload();
  };
  const registration = useEventRegistration(reload);

  return {
    activeTab,
    setActiveTab,
    selectedType,
    setSelectedType,
    viewingEvent,
    setViewingEvent,
    registration,
    events: list.items,
    page: list.page,
    totalPages: list.totalPages,
    total: list.total,
    setPage: list.setPage,
    isLoading: list.isLoading,
    error: list.error,
    reload,
    openCount: counts.data?.[0] ?? 0,
    pastCount: counts.data?.[1] ?? 0,
  };
}
