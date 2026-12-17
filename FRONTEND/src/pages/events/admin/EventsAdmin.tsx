import React from 'react';
import { Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Can } from '@/components/auth/Can';
import { PERMISSIONS } from '@/helpers/permissions';
import { formatDateRange } from '@/helpers/utils';
import type { AcademicEvent, EventStatus, EventType } from '@/types/events.types';
import { useEventsAdmin } from './hooks/useEventsAdmin';
import { EVENT_STATUS_META, EVENT_STATUS_OPTIONS, EVENT_TYPE_OPTIONS } from './helpers/eventsAdmin';
import { EventFormModal } from './components/EventFormModal';
import { RegistrationsModal } from './components/RegistrationsModal';

export const EventsAdmin: React.FC = () => {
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
          <p className="text-xs text-fg-muted line-clamp-1">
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
      render: (e) => <span className="text-xs text-fg-muted">{formatDateRange(e.startDate, e.endDate)}</span>,
    },
    {
      key: 'status',
      header: 'Estado',
      sortable: true,
      render: (e) => <Badge variant={EVENT_STATUS_META[e.status].variant}>{EVENT_STATUS_META[e.status].label}</Badge>,
    },
    {
      key: 'registeredCount',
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
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setViewingRegistrations(e)}
            title="Ver inscritos"
            className="p-2"
          >
            <Users className="w-4 h-4" />
          </Button>
          <Can do={PERMISSIONS.EVENTS_UPDATE}>
            <Button variant="ghost" size="sm" onClick={() => setEditing(e)} title="Editar evento" className="p-2">
              <Pencil className="w-4 h-4" />
            </Button>
          </Can>
          <Can do={PERMISSIONS.EVENTS_DELETE}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPendingDelete(e)}
              title="Eliminar evento"
              className="p-2 hover:text-rose-600"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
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
        data={list.items}
        rowKey={(e) => e.id}
        isLoading={list.isLoading}
        sort={list.sort}
        onSortChange={list.setSort}
        emptyTitle="Sin eventos"
        emptyDescription="Crea el primero o ajusta los filtros."
        toolbar={
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              placeholder="Buscar por título, descripción o lugar…"
              leftIcon={<Search className="w-4 h-4" />}
              defaultValue={list.params.search ?? ''}
              onChange={(e) => list.setParams({ search: e.target.value })}
              className="sm:max-w-xs"
            />
            <Select
              options={[{ value: 'all', label: 'Todos los tipos' }, ...EVENT_TYPE_OPTIONS]}
              value={list.params.type ?? 'all'}
              onChange={(e) => list.setParams({ type: e.target.value as EventType | 'all' })}
              className="sm:w-44"
            />
            <Select
              options={[{ value: 'all', label: 'Todos los estados' }, ...EVENT_STATUS_OPTIONS]}
              value={list.params.status ?? 'all'}
              onChange={(e) => list.setParams({ status: e.target.value as EventStatus | 'all' })}
              className="sm:w-52"
            />
          </div>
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
