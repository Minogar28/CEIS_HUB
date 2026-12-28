import { buttonClasses } from '@/components/ui/buttonStyles';
import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, FlaskConical, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { tableProps } from '@/hooks/usePaginatedList';
import { PageHeader } from '@/layouts/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { IconButton } from '@/components/ui/IconButton';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { TableToolbar } from '@/components/ui/TableToolbar';
import { Can } from '@/components/auth/Can';
import { CanManageSeedbed } from '@/components/auth/CanManageSeedbed';
import { PERMISSIONS } from '@/helpers/permissions';
import { buildPath, ROUTES } from '@/routes/routes';
import {
  SEEDBED_STATUS_LABEL,
  type ResearchLine,
  type Seedbed,
  type SeedbedStatus,
} from '@/types/seedbeds.types';
import { useSeedbedsList } from '../hooks/useSeedbedsList';
import { useCatalogOptions } from '@/hooks/useCatalogs';
import { ALL_LINES_OPTION, SEEDBED_STATUS_OPTIONS, STATUS_VARIANT } from '../helpers/seedbeds';

export const SeedbedsList: React.FC = () => {
  const lineOptions = [ALL_LINES_OPTION, ...useCatalogOptions('research_lines')];
  const { list, pendingDelete, setPendingDelete, isDeleting, remove, goToEdit } =
    useSeedbedsList();

  const columns: Column<Seedbed>[] = [
    {
      key: 'name',
      header: 'Semillero',
      sortable: true,
      render: (seedbed) => (
        <div className="flex items-start gap-3">
          <div className="shrink-0 w-9 h-9 rounded-xl bg-ceis-primary/10 text-ceis-primary flex items-center justify-center">
            <FlaskConical className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-fg">{seedbed.acronym}</span>
              <Badge variant={STATUS_VARIANT[seedbed.status]}>
                {SEEDBED_STATUS_LABEL[seedbed.status]}
              </Badge>
            </div>
            <p className="text-sm text-fg-muted mt-0.5 line-clamp-1 max-w-sm">{seedbed.name}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'researchLine',
      header: 'Línea',
      sortable: true,
      hideOnMobile: true,
      render: (seedbed) => <span className="text-sm text-fg-muted">{seedbed.researchLine}</span>,
    },
    {
      key: 'tutors',
      header: 'Tutores',
      hideOnMobile: true,
      render: (seedbed) => (
        <span className="text-sm text-fg-muted">
          {seedbed.tutors.length > 0
            ? seedbed.tutors.map((t) => t.name).join(', ')
            : seedbed.teachers?.join(', ') || 'Sin asignar'}
        </span>
      ),
    },
    {
      key: 'members',
      numeric: true,
      header: 'Integrantes',
      hideOnMobile: true,
      render: (seedbed) => (
        <span className="inline-flex items-center gap-1.5 text-sm text-fg-muted tabular-nums">
          <Users className="w-3.5 h-3.5" />
          {seedbed.members.length}
          {seedbed.capacity !== null && <span>/ {seedbed.capacity}</span>}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right w-px',
      render: (seedbed) => (
        <div className="flex items-center justify-end gap-1">
          <Link
            to={buildPath(ROUTES.seedbedDetail, { slug: seedbed.slug })}
            target="_blank"
            aria-label="Ver ficha pública"
            title="Ver ficha pública"
            className={buttonClasses({ variant: 'ghost', size: 'sm', className: 'p-2' })}
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
          <CanManageSeedbed seedbed={seedbed}>
            <IconButton label="Editar semillero" onClick={() => goToEdit(seedbed)}>
              <Pencil className="w-4 h-4" />
            </IconButton>
          </CanManageSeedbed>
          <Can do={PERMISSIONS.SEEDBEDS_DELETE}>
            <IconButton label="Eliminar semillero" danger onClick={() => setPendingDelete(seedbed)}>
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
        title="Semilleros de investigación"
        description="Administra los semilleros del programa, sus tutores y sus integrantes."
        actions={
          <Can do={PERMISSIONS.SEEDBEDS_CREATE}>
            <Link to={ROUTES.adminSeedbedNew} className={buttonClasses({ size: 'sm' })}>
              <Plus className="w-4 h-4" aria-hidden />
              Nuevo semillero
            </Link>
          </Can>
        }
      />

      <DataTable
        columns={columns}
        rowKey={(seedbed) => seedbed.id}
        label="Semilleros"
        {...tableProps(list)}
        emptyTitle="Aún no hay semilleros"
        emptyDescription="Crea el primero para que aparezca en el sitio público."
        toolbar={
          <TableToolbar
            search={{ value: list.params.search ?? '', onChange: (search) => list.setParams({ search }), placeholder: 'Buscar por nombre, sigla o descripción…' }}
            filters={[
              {
                key: 'researchLine',
                label: 'Línea de investigación',
                options: lineOptions,
                value: list.params.researchLine ?? 'all',
                onChange: (line) => list.setParams({ researchLine: line as ResearchLine | 'all' }),
              },
              {
                key: 'status',
                label: 'Estado',
                options: SEEDBED_STATUS_OPTIONS,
                value: list.params.status ?? 'all',
                onChange: (status) => list.setParams({ status: status as SeedbedStatus | 'all' }),
              },
            ]}
          />
        }
        footer={
          <Pagination
            page={list.page}
            totalPages={list.totalPages}
            total={list.total}
            onPageChange={list.setPage}
          />
        }
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={remove}
        isLoading={isDeleting}
        title={`Eliminar "${pendingDelete?.acronym}"`}
        message={
          <>
            El semillero dejará de aparecer en el sitio público y se eliminarán sus postulaciones
            asociadas. Esta acción no se puede deshacer.
          </>
        }
        confirmLabel="Eliminar semillero"
      />
    </>
  );
};

export default SeedbedsList;
