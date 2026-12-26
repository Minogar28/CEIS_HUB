import { buttonClasses } from '@/components/ui/buttonStyles';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ListTree, Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { TableToolbar } from '@/components/ui/TableToolbar';
import { Can } from '@/components/auth/Can';
import { useClientPagination } from '@/hooks/useClientPagination';
import { includesText } from '@/helpers/text';
import { PERMISSIONS } from '@/helpers/permissions';
import { buildPath, ROUTES } from '@/routes/routes';
import { CURRICULUM_SHIFT_LABELS, type Curriculum } from '@/types/curriculum.types';
import { useCurriculaAdmin } from './hooks/useCurriculaAdmin';
import { CurriculumFormModal } from './components/CurriculumFormModal';

const CURRENT_FILTER = [
  { value: 'all', label: 'Todos' },
  { value: 'current', label: 'Vigentes' },
  { value: 'previous', label: 'No vigentes' },
];

/** Versiones del pensum. Puede haber varias vigentes (cohortes distintas). */
export const CurriculaAdmin: React.FC = () => {
  const { list, editing, isCreating, pendingDelete, isDeleting, setEditing, setIsCreating, setPendingDelete, submit, remove, closeForm } =
    useCurriculaAdmin();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const curricula = list.data ?? [];
  const filtered = curricula.filter(
    (c) => (status === 'all' || c.isCurrent === (status === 'current')) && includesText(search, c.name, c.code, String(c.year), CURRICULUM_SHIFT_LABELS[c.shift] ?? 'Diurna')
  );
  const pagination = useClientPagination(filtered, 10, `${search}|${status}`);

  const columns: Column<Curriculum>[] = [
    {
      key: 'name',
      header: 'Pensum',
      render: (c) => (
        <Link to={buildPath(ROUTES.adminCurriculumEdit, { id: c.id })} className="group block min-w-0">
          <span className="font-semibold text-fg group-hover:text-ceis-primary">{c.name}</span>
          <span className="block text-sm text-fg-muted">{c.code}</span>
        </Link>
      ),
    },
    { key: 'year', header: 'Año de creación', numeric: true, render: (c) => <span className="tabular-nums">{c.year}</span> },
    { key: 'shift', header: 'Jornada', render: (c) => CURRICULUM_SHIFT_LABELS[c.shift] ?? '—' },
    {
      key: 'status',
      header: 'Estado',
      render: (c) => (c.isCurrent ? <Badge variant="success">Vigente</Badge> : <Badge variant="secondary">No vigente</Badge>),
    },
    {
      key: 'subjects',
      header: 'Asignaturas',
      hideOnMobile: true,
      render: (c) => (
        <span className="tabular-nums text-fg-muted">
          {c.subjectsCount} · {c.totalCredits} créditos
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right w-px',
      render: (c) => (
        <div className="flex items-center justify-end gap-1">
          <Link
            to={buildPath(ROUTES.adminCurriculumEdit, { id: c.id })}
            aria-label="Ver y editar asignaturas"
            title="Ver y editar asignaturas"
            className={buttonClasses({ variant: 'ghost', size: 'sm', className: 'p-2' })}
          >
            <ListTree className="h-4 w-4" />
          </Link>
          <Can do={PERMISSIONS.CURRICULA_UPDATE}>
            <IconButton label="Editar datos del pensum" onClick={() => setEditing(c)}>
              <Pencil className="h-4 w-4" />
            </IconButton>
          </Can>
          <Can do={PERMISSIONS.CURRICULA_DELETE}>
            <IconButton label="Eliminar pensum" danger onClick={() => setPendingDelete(c)}>
              <Trash2 className="h-4 w-4" />
            </IconButton>
          </Can>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Pensum"
        description="Versiones del plan de estudios. Las vigentes aparecen primero en la página pública; puede haber varias a la vez."
        actions={
          <Can do={PERMISSIONS.CURRICULA_CREATE}>
            <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setIsCreating(true)}>
              Nuevo pensum
            </Button>
          </Can>
        }
      />

      <DataTable
        label="Versiones del pensum"
        columns={columns}
        data={pagination.pageItems}
        rowKey={(c) => c.id}
        isLoading={list.isLoading}
        error={list.error}
        onRetry={list.reload}
        isFiltered={Boolean(search) || status !== 'all'}
        onClearFilters={() => {
          setSearch('');
          setStatus('all');
        }}
        emptyTitle="Aún no hay pensums"
        emptyDescription="Crea el primero y añade sus asignaturas a mano o desde un archivo de Excel."
        toolbar={
          <TableToolbar
            search={{ value: search, onChange: setSearch, placeholder: 'Buscar por nombre, código o año…' }}
            filters={[{ key: 'status', label: 'Estado', options: CURRENT_FILTER, value: status, onChange: setStatus }]}
          />
        }
        footer={<Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPageChange={pagination.setPage} />}
      />

      {(isCreating || editing !== null) && <CurriculumFormModal curriculum={editing} onClose={closeForm} onSubmit={submit} />}

      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={remove}
        isLoading={isDeleting}
        title={`Eliminar "${pendingDelete?.name}"`}
        message={`Se eliminarán también sus ${pendingDelete?.subjectsCount ?? 0} asignaturas. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar pensum"
      />
    </>
  );
};

export default CurriculaAdmin;
