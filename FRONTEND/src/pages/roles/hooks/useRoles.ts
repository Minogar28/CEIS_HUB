import { useState } from 'react';
import { toast } from 'sonner';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { createRole, deleteRole, listRoles, updateRole } from '@/services/role.service';
import { ApiError } from '@/helpers/apiError';
import type { PermissionKey } from '@/helpers/permissions';
import type { Role } from '@/types/security.types';
import type { ListParams } from '@/types/api.types';

export interface RoleFormSubmitValues {
  name: string;
  description: string;
  permissions: PermissionKey[];
}

/** Estado + operaciones CRUD de la página de roles. */
export function useRoles() {
  const list = usePaginatedList<Role, ListParams>(listRoles, {
    sortBy: 'name',
    sortDir: 'asc',
  });

  const [editing, setEditing] = useState<Role | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Role | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const submit = async (values: RoleFormSubmitValues) => {
    if (editing) {
      await updateRole(editing.id, values);
      toast.success(`Rol "${values.name}" actualizado`);
    } else {
      await createRole(values);
      toast.success(`Rol "${values.name}" creado`);
    }
    closeForm();
    list.refresh();
  };

  const remove = async () => {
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

  const closeForm = () => {
    setEditing(null);
    setIsCreating(false);
  };

  return {
    list,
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
  };
}
