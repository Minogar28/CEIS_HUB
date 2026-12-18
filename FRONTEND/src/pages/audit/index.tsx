import React, { useState } from 'react';
import { Eye } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { TableToolbar } from '@/components/ui/TableToolbar';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { formatDateTime } from '@/helpers/utils';
import { PageHeader } from '@/layouts/PageHeader';
import { listAudit, listAuditEntities, type ListAuditParams } from '@/services/audit.service';
import type { AuditEntry } from '@/types/audit.types';
import { actionLabel, entityLabel } from './helpers/audit';

/** Quién hizo qué y cuándo en el panel. Solo lectura. */
export const Audit: React.FC = () => {
  const list = usePaginatedList<AuditEntry, ListAuditParams>(listAudit, { sortBy: 'createdAt', sortDir: 'desc', entity: 'all', from: '', to: '' });
  const { data: entities } = useAsyncResource(listAuditEntities, []);
  const [viewing, setViewing] = useState<AuditEntry | null>(null);

  const columns: Column<AuditEntry>[] = [
    {
      key: 'createdAt',
      header: 'Fecha',
      sortable: true,
      render: (e) => <span className="text-xs text-fg-muted whitespace-nowrap tabular-nums">{formatDateTime(e.createdAt)}</span>,
    },
    {
      key: 'user',
      header: 'Persona',
      render: (e) =>
        e.user ? (
          <div className="min-w-0">
            <p className="font-medium text-fg truncate">{e.user.name}</p>
            <p className="text-xs text-fg-muted truncate">{e.user.email}</p>
          </div>
        ) : (
          <span className="text-fg-muted">Sin cuenta</span>
        ),
    },
    { key: 'action', header: 'Acción', sortable: true, render: (e) => actionLabel(e.action) },
    {
      key: 'entity',
      header: 'Módulo',
      sortable: true,
      hideOnMobile: true,
      render: (e) => (
        <span className="text-fg-muted">
          {entityLabel(e.entity)}
          {e.entityId && <span className="tabular-nums"> · n.º {e.entityId}</span>}
        </span>
      ),
    },
    {
      key: 'detail',
      header: '',
      className: 'text-right w-px',
      render: (e) => (
        <Button variant="ghost" size="sm" className="p-2" title="Ver detalle" onClick={() => setViewing(e)}>
          <Eye className="w-4 h-4" />
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Auditoría" description="Registro de las acciones hechas en la plataforma. No se puede editar ni borrar." />

      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(e) => e.id}
        isLoading={list.isLoading}
        sort={list.sort}
        onSortChange={list.setSort}
        emptyTitle="Sin registros"
        emptyDescription="No hay acciones con esta búsqueda o filtros."
        toolbar={
          <TableToolbar
            search={{ value: list.params.search ?? '', onChange: (search) => list.setParams({ search }), placeholder: 'Buscar por persona, correo o acción…' }}
            filters={[
              {
                key: 'entity',
                label: 'Módulo',
                options: [{ value: 'all', label: 'Todos' }, ...(entities ?? []).map((e) => ({ value: e, label: entityLabel(e) }))],
                value: list.params.entity ?? 'all',
                onChange: (entity) => list.setParams({ entity }),
              },
              { key: 'from', type: 'date', label: 'Desde', value: list.params.from ?? '', onChange: (from) => list.setParams({ from }) },
              { key: 'to', type: 'date', label: 'Hasta', value: list.params.to ?? '', onChange: (to) => list.setParams({ to }) },
            ]}
          />
        }
        footer={<Pagination page={list.page} totalPages={list.totalPages} total={list.total} onPageChange={list.setPage} />}
      />

      <Modal
        open={viewing !== null}
        onClose={() => setViewing(null)}
        title={viewing ? `${actionLabel(viewing.action)} · ${entityLabel(viewing.entity)}` : undefined}
        description={viewing ? `${viewing.user?.name ?? 'Sin cuenta'} · ${formatDateTime(viewing.createdAt)}` : undefined}
      >
        {viewing && (
          <div className="space-y-3 text-sm">
            <p className="text-fg-muted">
              Clave de la acción: <code className="text-fg">{viewing.action}</code>
            </p>
            {Object.keys(viewing.metadata ?? {}).length > 0 ? (
              <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-surface-3 p-3 text-xs text-fg">
                {JSON.stringify(viewing.metadata, null, 2)}
              </pre>
            ) : (
              <p className="text-fg-muted">Esta acción no guardó más datos.</p>
            )}
          </div>
        )}
      </Modal>
    </>
  );
};

export default Audit;
