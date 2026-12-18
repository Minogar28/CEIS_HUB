import { useEffect, useState } from 'react';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useCrudResource } from '@/hooks/useCrudResource';
import { toast } from 'sonner';
import { ACCOUNT_CREATED } from '../helpers/ceis';
import {
  createBoardMember,
  deleteBoardMember,
  listBoardMembers,
  updateBoardMember,
} from '@/services/ceis.service';
import type { BoardMember } from '@/types/ceis.types';
import { filterMembers } from '../helpers/ceis';
import type { BoardMemberFormValues } from '@/helpers/validations/boardMember.schema';

/** Estado + operaciones CRUD de la Junta Directiva de un periodo. */
export function useBoardMembers(periodId: string) {
  const { data, isLoading, error, reload } = useAsyncResource(
    () => listBoardMembers({ periodId, includeInactive: true }),
    [periodId]
  );
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');

  const crud = useCrudResource<BoardMember>({
    destroy: (member) => deleteBoardMember(member.id),
    onDeleted: reload,
    deletedMessage: (member) => `Integrante "${member.name}" eliminado`,
    deleteErrorMessage: 'No se pudo eliminar el integrante',
  });
  const { editing, closeForm } = crud;

  useEffect(() => {
    if (error) toast.error(error.message);
  }, [error]);

  const submit = async (values: BoardMemberFormValues) => {
    const payload = {
      ...values, // avatar vacío = quitar la foto
      githubUrl: values.githubUrl || undefined,
      linkedinUrl: values.linkedinUrl || undefined,
      periodId,
    };

    if (editing) {
      const saved = await updateBoardMember(editing.id, payload);
      toast.success(`Integrante "${values.name}" actualizado`, saved.accountCreated ? { description: ACCOUNT_CREATED } : undefined);
    } else {
      const saved = await createBoardMember(payload);
      toast.success(`Integrante "${values.name}" añadido`, saved.accountCreated ? { description: ACCOUNT_CREATED } : undefined);
    }
    closeForm();
    reload();
  };

  return { ...crud, total: data?.length ?? 0, members: filterMembers(data ?? [], search, status), isLoading, search, setSearch, status, setStatus, submit };
}
