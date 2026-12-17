import React from 'react';
import { Search } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { Pagination } from '@/components/ui/Pagination';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { listEventRegistrations } from '@/services/event.service';
import { formatDate } from '@/helpers/utils';
import type { ListParams } from '@/types/api.types';
import type { AcademicEvent, EventRegistration } from '@/types/events.types';

const columns: Column<EventRegistration>[] = [
  {
    key: 'name',
    header: 'Inscrito',
    sortable: true,
    render: (r) => (
      <div className="min-w-0">
        <p className="font-semibold text-fg truncate">{r.name}</p>
        <p className="text-xs text-fg-muted truncate">{r.email}</p>
      </div>
    ),
  },
  {
    key: 'studentCode',
    header: 'Código',
    render: (r) => <span className="text-sm tabular-nums text-fg-muted">{r.studentCode}</span>,
  },
  { key: 'semester', header: 'Semestre', hideOnMobile: true, render: (r) => r.semester },
  {
    key: 'createdAt',
    header: 'Fecha',
    sortable: true,
    hideOnMobile: true,
    render: (r) => <span className="text-xs text-fg-muted">{formatDate(r.createdAt)}</span>,
  },
];

/** Inscritos de un evento (events.read), paginados contra el servidor. */
export const RegistrationsModal: React.FC<{ event: AcademicEvent; onClose: () => void }> = ({
  event,
  onClose,
}) => {
  const list = usePaginatedList<EventRegistration, ListParams>(
    (params) => listEventRegistrations(event.id, params),
    { sortBy: 'createdAt', sortDir: 'asc' }
  );

  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      title={`Inscritos: ${event.title}`}
      description={
        event.capacity
          ? `${event.registeredCount} de ${event.capacity} cupos ocupados`
          : `${event.registeredCount} inscritos · sin límite de cupos`
      }
    >
      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(r) => r.id}
        isLoading={list.isLoading}
        sort={list.sort}
        onSortChange={list.setSort}
        emptyTitle="Aún no hay inscritos"
        toolbar={
          <Input
            placeholder="Buscar por nombre, correo o código…"
            leftIcon={<Search className="w-4 h-4" />}
            defaultValue=""
            onChange={(e) => list.setParams({ search: e.target.value })}
            className="sm:max-w-xs"
          />
        }
        footer={
          <Pagination page={list.page} totalPages={list.totalPages} total={list.total} onPageChange={list.setPage} />
        }
      />
    </Modal>
  );
};

export default RegistrationsModal;
