import { getEvent } from '@/services/event.service';
import { ROUTES } from '@/routes/routes';
import { useContentDetail } from '@/hooks/useContentDetail';
import { DetailNotice } from '@/components/ui/DetailNotice';
import React from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';
import { CardGridState } from '@/components/ui/CardGridState';
import { ContentList } from '@/components/ui/ContentRow';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { PublicPageHeader } from '@/components/ui/PublicPageHeader';
import { ViewSwitch } from '@/components/ui/ViewSwitch';
import { useSiteSection } from '@/hooks/useSiteModules';
import { useStoredChoice } from '@/hooks/useStoredChoice';
import { scrollToTop } from '@/helpers/utils';
import { ContentCalendar } from '@/pages/calendar/components/ContentCalendar';
import { useEvents } from './hooks/useEvents';
import { useCatalogNames } from '@/hooks/useCatalogs';
import { ALL_EVENT_TYPES, type EventTab } from './helpers/events';
import { EventDialogs } from './components/EventDialogs';
import { EventRow } from './components/EventRow';
import { EventsGrid } from './components/EventsGrid';
import { SegmentedControl, type SegmentedOption } from '@/components/ui/SegmentedControl';
import { TableToolbar } from '@/components/ui/TableToolbar';

const VIEWS = ['grid', 'list', 'calendar'] as const;

export const Events: React.FC = () => {
  const e = useEvents();
  const detail = useContentDetail(ROUTES.events, e.events, getEvent);
  const types = useCatalogNames('event_types');
  const header = useSiteSection('events', 'header');
  const [view, setView] = useStoredChoice('ceis_view_events', VIEWS, 'grid');

  const tabs: SegmentedOption<EventTab>[] = [
    { value: 'upcoming', label: `Próximos (${e.openCount})` },
    { value: 'past', label: `Pasados (${e.pastCount})` },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <PublicPageHeader title={header?.title} description={header?.subtitle} />

      <DetailNotice status={detail.status} subject="ese evento" onRetry={detail.retry} onDismiss={detail.close} />

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        {/* El calendario ya sitúa cada evento en el tiempo: las pestañas sobran */}
        {view !== 'calendar' && <SegmentedControl label="Eventos" options={tabs} value={e.activeTab} onChange={e.setActiveTab} />}
        <div className="ml-auto">
          <TableToolbar
            filters={[
              {
                key: 'type',
                label: 'Tipo de evento',
                value: e.selectedType === ALL_EVENT_TYPES ? 'all' : e.selectedType,
                onChange: (v) => e.setSelectedType(v === 'all' ? ALL_EVENT_TYPES : v),
                options: [{ value: 'all', label: 'Todos los tipos' }, ...types.map((t) => ({ value: t, label: t }))],
              },
            ]}
          >
            <ViewSwitch views={VIEWS} value={view} onChange={setView} />
          </TableToolbar>
        </div>
      </div>

      {view === 'calendar' ? (
        <ContentCalendar kinds={['event']} eventType={e.selectedType} />
      ) : (
        <CardGridState isLoading={e.isLoading} error={e.error} onRetry={e.reload}>
          {e.events.length > 0 ? (
            <div className="space-y-6">
              {view === 'list' ? (
                <ContentList>
                  {e.events.map((evt) => (
                    <EventRow key={evt.id} event={evt} onRegister={e.registration.setRegisteringEvent} />
                  ))}
                </ContentList>
              ) : (
                <EventsGrid events={e.events} onRegister={e.registration.setRegisteringEvent} />
              )}
              <Pagination
                page={e.page}
                totalPages={e.totalPages}
                total={e.total}
                onPageChange={(p) => {
                  e.setPage(p);
                  scrollToTop();
                }}
              />
            </div>
          ) : (
            <EmptyState
              icon={<CalendarIcon className="w-6 h-6" />}
              title="No hay eventos en esta categoría"
              description="Pronto anunciaremos nuevas fechas y actividades académicas."
            />
          )}
        </CardGridState>
      )}

      <EventDialogs viewing={detail.item} onCloseDetail={detail.close} registration={e.registration} />
    </div>
  );
};

export default Events;
