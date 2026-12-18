import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Pencil, Plus, Trash2 } from 'lucide-react';
import { Can } from '@/components/auth/Can';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { TableToolbar } from '@/components/ui/TableToolbar';
import { PERMISSIONS } from '@/helpers/permissions';
import { useClientPagination } from '@/hooks/useClientPagination';
import { PageHeader } from '@/layouts/PageHeader';
import { buildPath, ROUTES } from '@/routes/routes';
import { MAX_REPRESENTATIVES_PER_SEMESTER, SEMESTERS, type BoardPeriod } from '@/types/ceis.types';
import { DeletePeriodDialog } from './components/DeletePeriodDialog';
import { PeriodFormModal } from './components/PeriodFormModal';
import { filterPeriods } from './helpers/ceis';
import { periodDates } from './helpers/period';
import { useBoardPeriods } from './hooks/useBoardPeriods';

const PERIOD_FILTER = [
  { value: 'all', label: 'Todos' },
  { value: 'current', label: 'Vigente' },
  { value: 'past', label: 'No vigentes' },
];

const periodPath = (period: BoardPeriod) => buildPath(ROUTES.adminCeisPeriod, { id: period.id });

/** Periodos del CEIS. Dentro de cada uno están su junta directiva y sus representantes. */
export const BoardPeriods: React.FC = () => {
  const navigate = useNavigate();
  const p = useBoardPeriods({ onCreated: (period) => navigate(periodPath(period)) });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const pagination = useClientPagination(filterPeriods(p.periods, search, status), 10, `${search}|${status}`);
  const isFiltered = Boolean(search) || status !== 'all';

  const createButton = (
    <Can do={PERMISSIONS.CEIS_MEMBERS_CREATE}>
      <Button size="sm" leftIcon={<Plus className="w-4 h-4" />} onClick={() => p.setIsCreating(true)}>
        Nuevo periodo
      </Button>
    </Can>
  );

  const columns: Column<BoardPeriod>[] = [
    {
      key: 'name',
      header: 'Periodo',
      render: (period) => (
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={periodPath(period)}
              className="rounded font-semibold text-fg hover:text-ceis-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ceis-primary"
            >
              {period.name}
            </Link>
            {period.isCurrent && <Badge variant="success">Vigente</Badge>}
          </div>
          <p className="mt-0.5 text-xs text-fg-muted tabular-nums">{periodDates(period)}</p>
        </div>
      ),
    },
    {
      key: 'members',
      header: 'Junta Directiva',
      hideOnMobile: true,
      render: (period) => (
        <span className="text-fg-muted tabular-nums">{period.membersCount === 1 ? '1 integrante' : `${period.membersCount ?? 0} integrantes`}</span>
      ),
    },
    {
      key: 'representatives',
      header: 'Representantes',
      hideOnMobile: true,
      render: (period) => (
        <span className="text-fg-muted tabular-nums">
          {period.representativesCount ?? 0} de {SEMESTERS.length * MAX_REPRESENTATIVES_PER_SEMESTER}
        </span>
      ),
    },
    {
      key: 'actions',
      header: <span className="sr-only">Acciones</span>,
      className: 'text-right w-px',
      render: (period) => (
        // La fila entera abre el periodo: estos botones no deben hacerlo
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <Can do={PERMISSIONS.CEIS_MEMBERS_UPDATE}>
            <Button variant="ghost" size="sm" className="p-2" title="Editar periodo" onClick={() => p.setEditing(period)}>
              <Pencil className="h-4 w-4" />
            </Button>
          </Can>
          <Can do={PERMISSIONS.CEIS_MEMBERS_DELETE}>
            <Button variant="ghost" size="sm" className="p-2 hover:text-rose-600" title="Eliminar periodo" onClick={() => p.setPendingDelete(period)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </Can>
          <ArrowRight className="ml-1 hidden h-4 w-4 text-fg-subtle sm:block" aria-hidden />
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Junta Directiva"
        description="Entra a un periodo para agregar a su junta directiva y a sus representantes por semestre."
        actions={createButton}
      />
      <DataTable
        columns={columns}
        data={pagination.pageItems}
        rowKey={(period) => period.id}
        isLoading={p.isLoading}
        onRowClick={(period) => navigate(periodPath(period))}
        emptyTitle={p.error ? 'No pudimos cargar los periodos' : isFiltered ? 'Ningún periodo coincide' : 'Aún no hay periodos'}
        emptyDescription={
          p.error?.message ?? (isFiltered ? 'Prueba con otra búsqueda o filtro.' : 'Crea el primero, por ejemplo 2025-2026, y márcalo como vigente.')
        }
        emptyAction={
          p.error ? (
            <Button variant="outline" size="sm" onClick={p.reload}>
              Reintentar
            </Button>
          ) : undefined
        }
        toolbar={
          <TableToolbar
            search={{ value: search, onChange: setSearch, placeholder: 'Buscar periodo…' }}
            filters={[{ key: 'status', label: 'Vigencia', options: PERIOD_FILTER, value: status, onChange: setStatus }]}
          />
        }
        footer={<Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPageChange={pagination.setPage} />}
      />

      {(p.isCreating || p.editing) && <PeriodFormModal period={p.editing} onClose={p.closeForm} onSubmit={p.submit} />}
      <DeletePeriodDialog crud={p} />
    </>
  );
};

export default BoardPeriods;
