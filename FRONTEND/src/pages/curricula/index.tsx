import React from 'react';
import { Link } from 'react-router-dom';
import { ListTree, Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { Can } from '@/components/auth/Can';
import { useClientPagination } from '@/hooks/useClientPagination';
import { PERMISSIONS } from '@/helpers/permissions';
import { buildPath, ROUTES } from '@/routes/routes';
import type { Curriculum } from '@/types/curriculum.types';
import { useCurriculaAdmin } from './hooks/useCurriculaAdmin';
import { CurriculumFormModal } from './components/CurriculumFormModal';

/** Versiones del pensum. Puede haber varias vigentes (cohortes distintas). */
export const CurriculaAdmin: React.FC = () => {
  const { list, editing, isCreating, pendingDelete, isDeleting, setEditing, setIsCreating, setPendingDelete, submit, remove, closeForm } =
    useCurriculaAdmin();
  const pagination = useClientPagination(list.data ?? [], 10);

  const columns: Column<Curriculum>[] = [
    {
      key: 'name',
      header: 'Pensum',
      render: (c) => (
        <Link to={buildPath(ROUTES.adminCurriculumEdit, { id: c.id })} className="group block min-w-0">
          <span className="font-semibold text-fg group-hover:text-ceis-primary">{c.name}</span>
          <span className="block text-xs text-fg-muted">{c.code}</span>
        </Link>
      ),
    },
    { key: 'year', header: 'Año', render: (c) => <span className="tabular-nums">{c.year}</span> },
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
          <Link to={buildPath(ROUTES.adminCurriculumEdit, { id: c.id })}>
            <Button variant="ghost" size="sm" className="p-2" title="Ver y editar asignaturas">
              <ListTree className="h-4 w-4" />
            </Button>
          </Link>
          <Can do={PERMISSIONS.CURRICULA_UPDATE}>
            <Button variant="ghost" size="sm" className="p-2" title="Editar datos del pensum" onClick={() => setEditing(c)}>
              <Pencil className="h-4 w-4" />
            </Button>
          </Can>
          <Can do={PERMISSIONS.CURRICULA_DELETE}>
            <Button variant="ghost" size="sm" className="p-2 hover:text-rose-600" title="Eliminar pensum" onClick={() => setPendingDelete(c)}>
              <Trash2 className="h-4 w-4" />
            </Button>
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
        columns={columns}
        data={pagination.pageItems}
        rowKey={(c) => c.id}
        isLoading={list.isLoading}
        emptyTitle="Aún no hay pensums"
        emptyDescription="Crea el primero y añade sus asignaturas a mano o desde un archivo de Excel."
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
