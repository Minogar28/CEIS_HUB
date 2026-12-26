import React from 'react';
import { Modal } from '@/components/ui/Modal';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { TableToolbar } from '@/components/ui/TableToolbar';
import { tableProps, usePaginatedList } from '@/hooks/usePaginatedList';
import { listEventRegistrations, type ListEventRegistrationsParams } from '@/services/event.service';
import { SHIFT_FILTER_OPTIONS, shiftLabel } from '@/helpers/shift';
import { formatDate } from '@/helpers/utils';
import type { Shift } from '@/types/ceis.types';
import type { AcademicEvent, EventRegistration } from '@/types/events.types';

const columns: Column<EventRegistration>[] = [
  {
    key: 'name',
    header: 'Inscrito',
    sortable: true,
    render: (r) => (
      <div className="min-w-0">
        <p className="font-semibold text-fg truncate">{r.name}</p>
        <p className="text-sm text-fg-muted truncate">{r.email}</p>
      </div>
    ),
  },
  {
    key: 'studentCode',
    header: 'Código',
    render: (r) => <span className="text-sm tabular-nums text-fg-muted">{r.studentCode}</span>,
  },
  { key: 'semester', header: 'Semestre', numeric: true, sortable: true, hideOnMobile: true, render: (r) => r.semester },
  {
    key: 'shift',
    header: 'Jornada',
    sortable: true,
    render: (r) => <span className={r.shift ? 'text-sm text-fg' : 'text-sm text-fg-subtle'}>{shiftLabel(r.shift)}</span>,
  },
  {
    key: 'createdAt',
    header: 'Fecha',
    sortable: true,
    hideOnMobile: true,
    render: (r) => <span className="text-sm text-fg-muted whitespace-nowrap">{formatDate(r.createdAt)}</span>,
  },
];

/** Inscritos de un evento (events.read), paginados contra el servidor. */
export const RegistrationsModal: React.FC<{ event: AcademicEvent; onClose: () => void }> = ({
  event,
  onClose,
}) => {
  const list = usePaginatedList<EventRegistration, ListEventRegistrationsParams>(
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
        rowKey={(r) => r.id}
        label="Inscritos"
        {...tableProps(list)}
        emptyTitle="Aún no hay inscritos"
        emptyDescription="Cuando alguien se inscriba desde el sitio, aparecerá aquí."
        toolbar={
          <TableToolbar
            search={{ value: list.params.search ?? '', onChange: (search) => list.setParams({ search }), placeholder: 'Buscar por nombre, correo o código…' }}
            filters={[
              {
                key: 'shift',
                label: 'Jornada',
                options: SHIFT_FILTER_OPTIONS,
                value: list.params.shift ?? 'all',
                onChange: (shift) => list.setParams({ shift: shift as Shift | 'all' }),
              },
            ]}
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
