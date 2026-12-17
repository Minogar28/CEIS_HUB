import { useState } from 'react';
import { toast } from 'sonner';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import {
  createUser,
  deleteUser,
  listUsers,
  updateUser,
  type ListUsersParams,
} from '@/services/user.service';
import { listAllRoles } from '@/services/role.service';
import { ApiError } from '@/helpers/apiError';
import type { UserAccount } from '@/types/security.types';
import type { UserFormValues } from '../components/UserFormModal';

/** Estado + operaciones CRUD de la página de usuarios. */
export function useUsers() {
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

  const submit = async (values: UserFormValues) => {
    if (editing) {
      await updateUser(editing.id, values);
      toast.success(`Usuario "${values.firstName} ${values.lastName}" actualizado`);
    } else {
      await createUser(values);
      toast.success(`Usuario "${values.firstName} ${values.lastName}" creado`);
    }
    closeForm();
    list.refresh();
  };

  const remove = async () => {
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

  const closeForm = () => {
    setEditing(null);
    setIsCreating(false);
  };

  return {
    list,
    roles: roles ?? [],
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
