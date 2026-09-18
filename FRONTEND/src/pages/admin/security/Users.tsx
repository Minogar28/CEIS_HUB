import React, { useState } from 'react';
import { Crown, Pencil, Plus, Search, Trash2 } from 'lucide-react';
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
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import {
  createUser,
  deleteUser,
  listUsers,
  updateUser,
  type ListUsersParams,
} from '@/services/userService';
import { listAllRoles } from '@/services/roleService';
import { PERMISSIONS } from '@/lib/permissions';
import { formatDate } from '@/lib/utils';
import type { UserAccount, UserStatus } from '@/types/security.types';
import { ApiError } from '@/lib/apiError';
import { UserFormModal, type UserFormValues } from './UserFormModal';

const STATUS_META: Record<UserStatus, { label: string; variant: 'success' | 'warning' | 'secondary' }> =
  {
    active: { label: 'Activo', variant: 'success' },
    pending: { label: 'Pendiente', variant: 'warning' },
    inactive: { label: 'Inactivo', variant: 'secondary' },
  };

export const Users: React.FC = () => {
  const list = usePaginatedList<UserAccount, ListUsersParams>(listUsers, {
    sortBy: 'name',
    sortDir: 'asc',
    status: 'all',
    roleId: 'all',
  });

  // Los roles alimentan tanto el filtro como el formulario
  const { data: roles } = useAsyncResource(listAllRoles, []);
  const [editing, setEditing] = useState<UserAccount | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<UserAccount | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSubmit = async (values: UserFormValues) => {
    if (editing) {
      await updateUser(editing.id, values);
      toast.success(`Usuario "${values.name}" actualizado`);
    } else {
      await createUser({ ...values, roleIds: values.roleIds });
      toast.success(`Usuario "${values.name}" creado`);
    }
    setEditing(null);
    setIsCreating(false);
    list.refresh();
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await deleteUser(pendingDelete.id);
      toast.success(`Cuenta de "${pendingDelete.name}" eliminada`);
      setPendingDelete(null);
      list.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo eliminar la cuenta');
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: Column<UserAccount>[] = [
    {
      key: 'name',
      header: 'Usuario',
      sortable: true,
      render: (user) => (
        <div className="flex items-center gap-3">
          <div className="shrink-0 w-9 h-9 rounded-xl bg-ceis-primary/10 text-ceis-primary flex items-center justify-center text-xs font-bold">
            {user.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-fg truncate">{user.name}</span>
              {user.isSuperadmin && (
                <Crown
                  className="w-3.5 h-3.5 shrink-0 text-amber-500"
                  aria-label="Superadministrador"
                />
              )}
            </div>
            <p className="text-xs text-fg-muted truncate">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'studentCode',
      header: 'Código',
      hideOnMobile: true,
      render: (user) => (
        <span className="text-sm text-fg-muted tabular-nums">{user.studentCode ?? '—'}</span>
      ),
    },
    {
      key: 'roles',
      header: 'Roles',
      hideOnMobile: true,
      render: (user) => (
        <div className="flex flex-wrap gap-1">
          {user.roles.map((role) => (
            <Badge key={role.id} variant="primary">
              {role.name}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Estado',
      sortable: true,
      render: (user) => (
        <Badge variant={STATUS_META[user.status].variant}>{STATUS_META[user.status].label}</Badge>
      ),
    },
    {
      key: 'lastLoginAt',
      header: 'Último acceso',
      sortable: true,
      hideOnMobile: true,
      render: (user) => (
        <span className="text-xs text-fg-muted">
          {user.lastLoginAt ? formatDate(user.lastLoginAt) : 'Nunca'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right w-px',
      render: (user) => (
        <div className="flex items-center justify-end gap-1">
          <Can any={[PERMISSIONS.USERS_UPDATE, PERMISSIONS.USERS_ASSIGN_ROLES]}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEditing(user)}
              title="Editar usuario"
              className="p-2"
            >
              <Pencil className="w-4 h-4" />
            </Button>
          </Can>
          <Can do={PERMISSIONS.USERS_DELETE}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPendingDelete(user)}
              title={
                user.isSuperadmin
                  ? 'La cuenta de superadministrador no se elimina'
                  : 'Eliminar cuenta'
              }
              disabled={user.isSuperadmin}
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
        title="Usuarios"
        description="Cuentas registradas en la plataforma y los roles que tienen asignados."
        actions={
          <Can do={PERMISSIONS.USERS_CREATE}>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setIsCreating(true)}
            >
              Nuevo usuario
            </Button>
          </Can>
        }
      />

      <DataTable
        columns={columns}
        data={list.items}
        rowKey={(user) => user.id}
        isLoading={list.isLoading}
        sort={list.sort}
        onSortChange={list.setSort}
        emptyTitle="Sin usuarios que coincidan"
        emptyDescription="Ajusta la búsqueda o los filtros para ver otros resultados."
        toolbar={
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              placeholder="Buscar por nombre, correo o código…"
              leftIcon={<Search className="w-4 h-4" />}
              defaultValue={list.params.search ?? ''}
              onChange={(e) => list.setParams({ search: e.target.value })}
              className="sm:max-w-xs"
            />
            <Select
              options={[
                { value: 'all', label: 'Todos los estados' },
                { value: 'active', label: 'Activos' },
                { value: 'pending', label: 'Pendientes' },
                { value: 'inactive', label: 'Inactivos' },
              ]}
              value={list.params.status ?? 'all'}
              onChange={(e) => list.setParams({ status: e.target.value as UserStatus | 'all' })}
              className="sm:w-48"
            />
            <Select
              options={[
                { value: 'all', label: 'Todos los roles' },
                ...(roles ?? []).map((role) => ({ value: role.id, label: role.name })),
              ]}
              value={list.params.roleId ?? 'all'}
              onChange={(e) => list.setParams({ roleId: e.target.value })}
              className="sm:w-52"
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

      {(isCreating || editing !== null) && (
        <UserFormModal
          user={editing}
          roles={roles ?? []}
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
        title={`Eliminar la cuenta de "${pendingDelete?.name}"`}
        message="La persona perderá el acceso a la plataforma de inmediato. Esta acción no se puede deshacer."
        confirmLabel="Eliminar cuenta"
      />
    </>
  );
};

export default Users;
