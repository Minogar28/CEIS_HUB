import React from 'react';
import { Pencil, Plus, Trash2, Users } from 'lucide-react';
import { tableProps } from '@/hooks/usePaginatedList';
import { PageHeader } from '@/layouts/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { TableToolbar } from '@/components/ui/TableToolbar';
import { Can } from '@/components/auth/Can';
import { PERMISSIONS } from '@/helpers/permissions';
import { formatDateRange } from '@/helpers/utils';
import type { AcademicEvent, EventStatus, EventType } from '@/types/events.types';
import { useEventsAdmin } from './hooks/useEventsAdmin';
import { useCatalogOptions } from '@/hooks/useCatalogs';
import { EVENT_STATUS_META, EVENT_STATUS_OPTIONS } from './helpers/eventsAdmin';
import { EventFormModal } from './components/EventFormModal';
import { RegistrationsModal } from './components/RegistrationsModal';

export const EventsAdmin: React.FC = () => {
  const typeOptions = useCatalogOptions('event_types');
  const {
    list,
    editing,
    isCreating,
    viewingRegistrations,
    pendingDelete,
    isDeleting,
    setEditing,
    setIsCreating,
    setViewingRegistrations,
    setPendingDelete,
    submit,
    remove,
    closeForm,
  } = useEventsAdmin();

  const columns: Column<AcademicEvent>[] = [
    {
      key: 'title',
      header: 'Evento',
      sortable: true,
      render: (e) => (
        <div className="min-w-0">
          <p className="font-semibold text-fg line-clamp-1">{e.title}</p>
          <p className="text-sm text-fg-muted line-clamp-1">
            {e.type} · {e.isVirtual ? 'Virtual' : e.location || 'Sin lugar definido'}
          </p>
        </div>
      ),
    },
    {
      key: 'startDate',
      header: 'Fecha',
      sortable: true,
      hideOnMobile: true,
      render: (e) => <span className="text-sm text-fg-muted">{formatDateRange(e.startDate, e.endDate)}</span>,
    },
    {
      key: 'status',
      header: 'Estado',
      sortable: true,
      render: (e) =>
        e.status === 'open' && e.hasEnded ? (
          // Sigue «abierto» en la base, pero ya pasó: el sitio lo muestra en «Pasados» y no admite inscripciones
          <Badge variant="secondary">Ya terminó</Badge>
        ) : (
          <Badge variant={EVENT_STATUS_META[e.status].variant}>{EVENT_STATUS_META[e.status].label}</Badge>
        ),
    },
    {
      key: 'registeredCount',
      numeric: true,
      header: 'Inscritos',
      hideOnMobile: true,
      render: (e) => (
        <span className="text-sm tabular-nums text-fg">
          {e.registeredCount}
          {e.capacity ? <span className="text-fg-muted"> / {e.capacity}</span> : null}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right w-px',
      render: (e) => (
        <div className="flex items-center justify-end gap-1">
          <IconButton label="Ver inscritos" onClick={() => setViewingRegistrations(e)}>
            <Users className="w-4 h-4" />
          </IconButton>
          <Can do={PERMISSIONS.EVENTS_UPDATE}>
            <IconButton label="Editar evento" onClick={() => setEditing(e)}>
              <Pencil className="w-4 h-4" />
            </IconButton>
          </Can>
          <Can do={PERMISSIONS.EVENTS_DELETE}>
            <IconButton label="Eliminar evento" danger onClick={() => setPendingDelete(e)}>
              <Trash2 className="w-4 h-4" />
            </IconButton>
          </Can>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Eventos"
        description="Calendario académico, cupos e inscripciones."
        actions={
          <Can do={PERMISSIONS.EVENTS_CREATE}>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setIsCreating(true)}
            >
              Nuevo evento
            </Button>
          </Can>
        }
      />

      <DataTable
        columns={columns}
        rowKey={(e) => e.id}
        label="Eventos"
        {...tableProps(list)}
        emptyTitle="Aún no hay eventos"
        emptyDescription="Crea el primero con «Nuevo evento»."
        toolbar={
          <TableToolbar
            search={{ value: list.params.search ?? '', onChange: (search) => list.setParams({ search }), placeholder: 'Buscar por título, descripción o lugar…' }}
            filters={[
              {
                key: 'type',
                label: 'Tipo',
                options: [{ value: 'all', label: 'Todos' }, ...typeOptions],
                value: list.params.type ?? 'all',
                onChange: (type) => list.setParams({ type: type as EventType | 'all' }),
              },
              {
                key: 'status',
                label: 'Estado',
                options: [{ value: 'all', label: 'Todos' }, ...EVENT_STATUS_OPTIONS],
                value: list.params.status ?? 'all',
                onChange: (status) => list.setParams({ status: status as EventStatus | 'all' }),
              },
            ]}
          />
        }
        footer={
          <Pagination page={list.page} totalPages={list.totalPages} total={list.total} onPageChange={list.setPage} />
        }
      />

      {(isCreating || editing !== null) && (
        <EventFormModal event={editing} onClose={closeForm} onSubmit={submit} />
      )}

      {viewingRegistrations && (
        <RegistrationsModal event={viewingRegistrations} onClose={() => setViewingRegistrations(null)} />
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={remove}
        isLoading={isDeleting}
        title={`Eliminar "${pendingDelete?.title}"`}
        message="Se eliminarán también todas sus inscripciones. Esta acción no se puede deshacer."
        confirmLabel="Eliminar evento"
      />
    </>
  );
};

export default EventsAdmin;
