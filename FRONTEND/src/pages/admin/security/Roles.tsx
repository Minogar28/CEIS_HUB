import React, { useState } from 'react';
import { Lock, Pencil, Plus, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/layouts/DashboardLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { Pagination } from '@/components/ui/Pagination';
import { Can } from '@/components/auth/Can';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { createRole, deleteRole, listRoles, updateRole } from '@/services/roleService';
import { ALL_PERMISSIONS, PERMISSIONS, PERMISSION_CATALOG } from '@/lib/permissions';
import type { PermissionKey } from '@/lib/permissions';
import type { Role } from '@/types/security.types';
import type { ListParams } from '@/types/api.types';
import { ApiError } from '@/lib/apiError';
import { RoleFormModal } from './RoleFormModal';

export const Roles: React.FC = () => {
  const list = usePaginatedList<Role, ListParams>(listRoles, { sortBy: 'name', sortDir: 'asc' });

  const [editing, setEditing] = useState<Role | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Role | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSubmit = async (values: {
    name: string;
    description: string;
    permissions: PermissionKey[];
  }) => {
    if (editing) {
      await updateRole(editing.id, values);
      toast.success(`Rol "${values.name}" actualizado`);
    } else {
      await createRole(values);
      toast.success(`Rol "${values.name}" creado`);
    }
    setEditing(null);
    setIsCreating(false);
    list.refresh();
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await deleteRole(pendingDelete.id);
      toast.success(`Rol "${pendingDelete.name}" eliminado`);
      setPendingDelete(null);
      list.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo eliminar el rol');
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: Column<Role>[] = [
    {
      key: 'name',
      header: 'Rol',
      sortable: true,
      render: (role) => (
        <div className="flex items-start gap-3">
          <div className="shrink-0 w-9 h-9 rounded-xl bg-ceis-primary/10 text-ceis-primary flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-fg">{role.name}</span>
              {role.isSystem && (
                <Badge variant="secondary" className="gap-1">
                  <Lock className="w-3 h-3" /> Sistema
                </Badge>
              )}
            </div>
            <p className="text-xs text-fg-muted mt-0.5 line-clamp-2 max-w-md">{role.description}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'permissions',
      header: 'Permisos',
      hideOnMobile: true,
      render: (role) => {
        const isFullAccess = role.permissions.length >= ALL_PERMISSIONS.length;
        return isFullAccess ? (
          <Badge variant="primary">Acceso total</Badge>
        ) : (
          <span className="text-sm text-fg-muted tabular-nums">
            {role.permissions.length} de {ALL_PERMISSIONS.length}
          </span>
        );
      },
    },
    {
      key: 'usersCount',
      header: 'Usuarios',
      sortable: true,
      hideOnMobile: true,
      render: (role) => <span className="tabular-nums text-fg-muted">{role.usersCount ?? 0}</span>,
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right w-px',
      render: (role) => (
        <div className="flex items-center justify-end gap-1">
          <Can do={PERMISSIONS.ROLES_UPDATE}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEditing(role)}
              title="Editar rol"
              className="p-2"
            >
              <Pencil className="w-4 h-4" />
            </Button>
          </Can>
          <Can do={PERMISSIONS.ROLES_DELETE}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPendingDelete(role)}
              title={role.isSystem ? 'Los roles del sistema no se eliminan' : 'Eliminar rol'}
              disabled={role.isSystem}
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
        title="Roles y permisos"
        description="Define qué puede hacer cada tipo de usuario dentro de la plataforma."
        actions={
          <Can do={PERMISSIONS.ROLES_CREATE}>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setIsCreating(true)}
            >
              Nuevo rol
            </Button>
          </Can>
        }
      />

      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(role) => role.id}
        isLoading={list.isLoading}
        sort={list.sort}
        onSortChange={list.setSort}
        emptyTitle="Sin roles registrados"
        emptyDescription="Crea el primer rol para empezar a asignar permisos."
        toolbar={
          <Input
            placeholder="Buscar por nombre o descripción…"
            leftIcon={<Search className="w-4 h-4" />}
            defaultValue={list.params.search ?? ''}
            onChange={(e) => list.setParams({ search: e.target.value } as Partial<ListParams>)}
            className="max-w-sm"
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

      <div className="mt-4 text-xs text-fg-muted bg-surface-3 rounded-xl p-3.5 leading-relaxed">
        <strong className="text-fg">Nota de seguridad:</strong> estos permisos controlan qué se
        muestra en la interfaz. La validación definitiva la hace el backend en cada petición, por lo
        que un usuario no obtiene acceso real manipulando el navegador.
      </div>

      {(isCreating || editing !== null) && (
        <RoleFormModal
          role={editing}
          catalog={PERMISSION_CATALOG}
          onClose={() => {
            setIsCreating(false);
            setEditing(null);
          }}
          onSubmit={handleSubmit}
        />
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
        title={`Eliminar el rol "${pendingDelete?.name}"`}
        message={
          <>
            Esta acción no se puede deshacer. Los usuarios que tengan este rol perderán los permisos
            que les otorgaba.
            {(pendingDelete?.usersCount ?? 0) > 0 && (
              <strong className="block mt-2 text-rose-600 dark:text-rose-400">
                Actualmente hay {pendingDelete?.usersCount} usuario(s) con este rol.
              </strong>
            )}
          </>
        }
        confirmLabel="Eliminar rol"
      />
    </>
  );
};

export default Roles;
