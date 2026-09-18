import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ExternalLink, FlaskConical, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/layouts/DashboardLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Can } from '@/components/auth/Can';
import { CanManageSeedbed } from '@/components/auth/CanManageSeedbed';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import {
  deleteSeedbed,
  listSeedbeds,
  type ListSeedbedsParams,
} from '@/services/seedbedService';
import { PERMISSIONS } from '@/lib/permissions';
import { buildPath, ROUTES } from '@/routes/routes';
import {
  RESEARCH_LINES,
  SEEDBED_STATUS_LABEL,
  type ResearchLine,
  type Seedbed,
  type SeedbedStatus,
} from '@/types/seedbed.types';
import { ApiError } from '@/lib/apiError';

const STATUS_VARIANT: Record<SeedbedStatus, 'success' | 'warning' | 'secondary'> = {
  activo: 'success',
  en_formacion: 'warning',
  inactivo: 'secondary',
};

export const SeedbedsList: React.FC = () => {
  const navigate = useNavigate();
  const list = usePaginatedList<Seedbed, ListSeedbedsParams>(listSeedbeds, {
    sortBy: 'name',
    sortDir: 'asc',
    status: 'all',
    researchLine: 'all',
  });

  const [pendingDelete, setPendingDelete] = useState<Seedbed | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await deleteSeedbed(pendingDelete.id);
      toast.success(`Semillero "${pendingDelete.name}" eliminado`);
      setPendingDelete(null);
      list.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo eliminar el semillero');
    } finally {
      setIsDeleting(false);
    }
  };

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
            <p className="text-xs text-fg-muted mt-0.5 line-clamp-1 max-w-sm">{seedbed.name}</p>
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
            : 'Sin asignar'}
        </span>
      ),
    },
    {
      key: 'members',
      header: 'Integrantes',
      hideOnMobile: true,
      render: (seedbed) => (
        <span className="inline-flex items-center gap-1.5 text-sm text-fg-muted tabular-nums">
          <Users className="w-3.5 h-3.5" />
          {seedbed.members.length}
          {seedbed.capacity !== null && <span className="text-fg-subtle">/ {seedbed.capacity}</span>}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right w-px',
      render: (seedbed) => (
        <div className="flex items-center justify-end gap-1">
          <Link to={buildPath(ROUTES.seedbedDetail, { slug: seedbed.slug })} target="_blank">
            <Button variant="ghost" size="sm" title="Ver ficha pública" className="p-2">
              <ExternalLink className="w-4 h-4" />
            </Button>
          </Link>
          <CanManageSeedbed seedbed={seedbed}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(buildPath(ROUTES.adminSeedbedEdit, { id: seedbed.id }))}
              title="Editar semillero"
              className="p-2"
            >
              <Pencil className="w-4 h-4" />
            </Button>
          </CanManageSeedbed>
          <Can do={PERMISSIONS.SEEDBEDS_DELETE}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPendingDelete(seedbed)}
              title="Eliminar semillero"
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
        title="Semilleros de investigación"
        description="Administra los semilleros del programa, sus tutores y sus integrantes."
        actions={
          <Can do={PERMISSIONS.SEEDBEDS_CREATE}>
            <Link to={ROUTES.adminSeedbedNew}>
              <Button variant="primary" size="sm" leftIcon={<Plus className="w-4 h-4" />}>
                Nuevo semillero
              </Button>
            </Link>
          </Can>
        }
      />

      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(seedbed) => seedbed.id}
        isLoading={list.isLoading}
        sort={list.sort}
        onSortChange={list.setSort}
        emptyTitle="Sin semilleros registrados"
        emptyDescription="Crea el primer semillero para que aparezca en el sitio público."
        toolbar={
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              placeholder="Buscar por nombre, sigla o descripción…"
              leftIcon={<Search className="w-4 h-4" />}
              defaultValue={list.params.search ?? ''}
              onChange={(e) => list.setParams({ search: e.target.value })}
              className="sm:max-w-xs"
            />
            <Select
              options={[
                { value: 'all', label: 'Todas las líneas' },
                ...RESEARCH_LINES.map((line) => ({ value: line, label: line })),
              ]}
              value={list.params.researchLine ?? 'all'}
              onChange={(e) =>
                list.setParams({ researchLine: e.target.value as ResearchLine | 'all' })
              }
              className="sm:w-60"
            />
            <Select
              options={[
                { value: 'all', label: 'Todos los estados' },
                { value: 'activo', label: 'Activos' },
                { value: 'en_formacion', label: 'En formación' },
                { value: 'inactivo', label: 'Inactivos' },
              ]}
              value={list.params.status ?? 'all'}
              onChange={(e) => list.setParams({ status: e.target.value as SeedbedStatus | 'all' })}
              className="sm:w-48"
            />
          </div>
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
        onConfirm={handleDelete}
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
