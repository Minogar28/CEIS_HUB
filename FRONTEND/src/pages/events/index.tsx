import React from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';
import { CardGridState } from '@/components/ui/CardGridState';
import { ContentList } from '@/components/ui/ContentRow';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterChip } from '@/components/ui/FilterChip';
import { Pagination } from '@/components/ui/Pagination';
import { PublicPageHeader } from '@/components/ui/PublicPageHeader';
import { ViewSwitch } from '@/components/ui/ViewSwitch';
import { useSiteSection } from '@/hooks/useSiteModules';
import { useStoredChoice } from '@/hooks/useStoredChoice';
import { cn, scrollToTop } from '@/helpers/utils';
import { ContentCalendar } from '@/pages/calendar/components/ContentCalendar';
import { useEvents } from './hooks/useEvents';
import { useCatalogNames } from '@/hooks/useCatalogs';
import { ALL_EVENT_TYPES, type EventTab } from './helpers/events';
import { EventDialogs } from './components/EventDialogs';
import { EventRow } from './components/EventRow';
import { EventsGrid } from './components/EventsGrid';

const VIEWS = ['grid', 'list', 'calendar'] as const;

export const Events: React.FC = () => {
  const e = useEvents();
  const types = [ALL_EVENT_TYPES, ...useCatalogNames('event_types')];
  const header = useSiteSection('events', 'header');
  const [view, setView] = useStoredChoice('ceis_view_events', VIEWS, 'grid');

  const tabs: [EventTab, string][] = [
    ['upcoming', `Próximos (${e.openCount})`],
    ['past', `Pasados (${e.pastCount})`],
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <PublicPageHeader title={header?.title} description={header?.subtitle} />

      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between border-b border-border pb-4">
        <div className="flex w-full items-center justify-between gap-3 md:w-auto">
          {/* El calendario ya sitúa cada evento en el tiempo: las pestañas sobran */}
          {view !== 'calendar' && (
            <div className="flex items-center gap-2 bg-surface-3 p-1 rounded-2xl">
              {tabs.map(([tab, label]) => (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={e.activeTab === tab}
                  onClick={() => e.setActiveTab(tab)}
                  className={cn(
                    'px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer',
                    e.activeTab === tab ? 'bg-surface text-ceis-primary shadow-sm' : 'text-fg-muted hover:text-fg'
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <ViewSwitch views={VIEWS} value={view} onChange={setView} />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 scrollbar-none" role="group" aria-label="Tipo de evento">
          {types.map((type) => (
            <FilterChip key={type} selected={e.selectedType === type} onClick={() => e.setSelectedType(type)}>
              {type}
            </FilterChip>
          ))}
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
                    <EventRow key={evt.id} event={evt} onViewDetails={e.setViewingEvent} onRegister={e.registration.setRegisteringEvent} />
                  ))}
                </ContentList>
              ) : (
                <EventsGrid events={e.events} onViewDetails={e.setViewingEvent} onRegister={e.registration.setRegisteringEvent} />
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

      <EventDialogs viewing={e.viewingEvent} onCloseDetail={() => e.setViewingEvent(null)} registration={e.registration} />
    </div>
  );
};

export default Events;
