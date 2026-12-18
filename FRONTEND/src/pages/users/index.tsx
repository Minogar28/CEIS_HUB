import React from 'react';
import { Crown, Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { TableToolbar } from '@/components/ui/TableToolbar';
import { Can } from '@/components/auth/Can';
import { PERMISSIONS } from '@/helpers/permissions';
import { formatDate } from '@/helpers/utils';
import type { UserAccount, UserStatus } from '@/types/security.types';
import { useUsers } from './hooks/useUsers';
import { STATUS_META, USER_STATUS_FILTER } from './helpers/users';
import { UserFormModal } from './components/UserFormModal';

export const Users: React.FC = () => {
  const {
    list,
    roles,
    editing,
    isCreating,
    pendingDelete,
    isDeleting,
    setEditing,
    setIsCreating,
    setPendingDelete,
    submit,
    remove,
    closeForm,
  } = useUsers();

  const columns: Column<UserAccount>[] = [
    {
      key: 'name',
      header: 'Usuario',
      sortable: true,
      render: (user) => (
        <div className="flex items-center gap-3">
          <Avatar name={user.name} src={user.avatarUrl} size="sm" />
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
          <TableToolbar
            search={{ value: list.params.search ?? '', onChange: (search) => list.setParams({ search }), placeholder: 'Buscar por nombre, correo o código…' }}
            filters={[
              {
                key: 'status',
                label: 'Estado',
                options: USER_STATUS_FILTER,
                value: list.params.status ?? 'all',
                onChange: (status) => list.setParams({ status: status as UserStatus | 'all' }),
              },
              {
                key: 'role',
                label: 'Rol',
                options: [{ value: 'all', label: 'Todos' }, ...roles.map((role) => ({ value: role.id, label: role.name }))],
                value: list.params.roleId ?? 'all',
                onChange: (roleId) => list.setParams({ roleId }),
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

      {(isCreating || editing !== null) && (
        <UserFormModal user={editing} roles={roles} onClose={closeForm} onSubmit={submit} />
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={remove}
        isLoading={isDeleting}
        title={`Eliminar la cuenta de "${pendingDelete?.name}"`}
        message="La persona perderá el acceso a la plataforma de inmediato. Esta acción no se puede deshacer."
        confirmLabel="Eliminar cuenta"
      />
    </>
  );
};

export default Users;
