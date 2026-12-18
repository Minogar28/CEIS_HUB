import { toast } from 'sonner';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { useCrudResource } from '@/hooks/useCrudResource';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import {
  createUser,
  deleteUser,
  listUsers,
  updateUser,
  type ListUsersParams,
} from '@/services/user.service';
import { listAllRoles } from '@/services/role.service';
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
  const crud = useCrudResource<UserAccount>({
    destroy: (user) => deleteUser(user.id),
    onDeleted: list.refresh,
    deletedMessage: (user) => `Cuenta de "${user.name}" eliminada`,
    deleteErrorMessage: 'No se pudo eliminar la cuenta',
  });
  const { editing, closeForm } = crud;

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

  return { ...crud, list, roles: roles ?? [], submit };
}
