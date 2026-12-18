import { toast } from 'sonner';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { useCrudResource } from '@/hooks/useCrudResource';
import { createRole, deleteRole, listRoles, updateRole } from '@/services/role.service';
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

  const crud = useCrudResource<Role>({
    destroy: (role) => deleteRole(role.id),
    onDeleted: list.refresh,
    deletedMessage: (role) => `Rol "${role.name}" eliminado`,
    deleteErrorMessage: 'No se pudo eliminar el rol',
  });
  const { editing, closeForm } = crud;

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

  return { ...crud, list, submit };
}
