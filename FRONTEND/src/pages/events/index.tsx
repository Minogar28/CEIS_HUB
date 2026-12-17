import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { PublicPageHeader } from '@/components/ui/PublicPageHeader';
import { useClientPagination } from '@/hooks/useClientPagination';
import React from 'react';
import { CardGridState } from '@/components/ui/CardGridState';
import { Calendar as CalendarIcon } from 'lucide-react';
import { useEvents } from './hooks/useEvents';
import { EVENT_TYPES } from './helpers/events';
import { EventCard } from './components/EventCard';
import { EventDetailModal } from './components/EventDetailModal';
import { EventRegistrationModal } from './components/EventRegistrationModal';

export const Events: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    selectedType,
    setSelectedType,
    registeringEvent,
    setRegisteringEvent,
    viewingDetailEvent,
    setViewingDetailEvent,
    filteredEvents,
    isLoading,
    error,
    reload,
    openCount,
    pastCount,
    form,
    submitRegistration,
    startRegistration,
  } = useEvents();
  const pagination = useClientPagination(filteredEvents, 9, `${activeTab}|${selectedType}`);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <PublicPageHeader
        title="Eventos, talleres y hackathons"
        description="Actividades formativas, torneos de programación, congresos y asambleas organizadas por el Consejo Estudiantil de Ingeniería de Sistemas."
      />

      {/* Tabs & Type Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between border-b border-border pb-4">
        {/* Próximos vs Pasados */}
        <div className="flex items-center gap-2 bg-surface-3 p-1 rounded-2xl">
          <button
            type="button"
            onClick={() => setActiveTab('upcoming')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'upcoming'
                ? 'bg-surface text-ceis-primary shadow-sm'
                : 'text-fg-muted hover:text-fg'
            }`}
          >
            Próximos ({openCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('past')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'past'
                ? 'bg-surface text-ceis-primary shadow-sm'
                : 'text-fg-muted hover:text-fg'
            }`}
          >
            Pasados ({pastCount})
          </button>
        </div>

        {/* Filtro por tipo */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 scrollbar-none">
          {EVENT_TYPES.map((type) => {
            const isSelected = selectedType === type;
            return (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-ceis-dark text-white'
                    : 'bg-surface text-fg-muted border border-border hover:bg-surface-2'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </div>

      {/* Event Cards Grid */}
      <CardGridState isLoading={isLoading} error={error} onRetry={reload}>
        {filteredEvents.length > 0 ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pagination.pageItems.map((evt) => (
              <EventCard
                key={evt.id}
                event={evt}
                onViewDetails={setViewingDetailEvent}
                onRegister={setRegisteringEvent}
              />
            ))}
            </div>
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={(p) => {
                pagination.setPage(p);
                window.scrollTo({ top: 0, behavior: 'smooth' });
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

      {/* Modal de Detalle de Evento */}
      {viewingDetailEvent && (
        <EventDetailModal
          event={viewingDetailEvent}
          onClose={() => setViewingDetailEvent(null)}
          onRegister={startRegistration}
        />
      )}

      {/* Modal de Registro a Evento */}
      {registeringEvent && (
        <EventRegistrationModal
          event={registeringEvent}
          form={form}
          onSubmit={submitRegistration}
          onClose={() => setRegisteringEvent(null)}
        />
      )}
    </div>
  );
};

export default Events;
