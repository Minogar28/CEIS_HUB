import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  createBoardMember,
  deleteBoardMember,
  listBoardMembers,
  updateBoardMember,
} from '@/services/ceis.service';
import { ApiError, toApiError } from '@/helpers/apiError';
import type { BoardMember } from '@/types/ceis.types';
import { filterMembers } from '../helpers/ceis';
import type { BoardMemberFormValues } from '../components/BoardMemberFormModal';

/** Estado + operaciones CRUD de la Mesa Directiva. */
export function useBoardMembers() {
  const [members, setMembers] = useState<BoardMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [reloadToken, setReloadToken] = useState(0);

  const [editing, setEditing] = useState<BoardMember | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<BoardMember | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const refresh = () => setReloadToken((n) => n + 1);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);

    listBoardMembers()
      .then((data) => {
        if (!cancelled) setMembers(data);
      })
      .catch((error) => {
        if (!cancelled) toast.error(toApiError(error).message);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const submit = async (values: BoardMemberFormValues) => {
    const payload = {
      name: values.name,
      role: values.role,
      semester: values.semester,
      email: values.email,
      bio: values.bio,
      githubUrl: values.githubUrl || undefined,
      linkedinUrl: values.linkedinUrl || undefined,
      isExecutive: values.isExecutive,
    };

    if (editing) {
      await updateBoardMember(editing.id, payload);
      toast.success(`Integrante "${values.name}" actualizado`);
    } else {
      await createBoardMember(payload);
      toast.success(`Integrante "${values.name}" añadido`);
    }
    closeForm();
    refresh();
  };

  const remove = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await deleteBoardMember(pendingDelete.id);
      toast.success(`Integrante "${pendingDelete.name}" eliminado`);
      setPendingDelete(null);
      refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo eliminar el integrante');
    } finally {
      setIsDeleting(false);
    }
  };

  const closeForm = () => {
    setEditing(null);
    setIsCreating(false);
  };

  return {
    members: filterMembers(members, search),
    isLoading,
    search,
    setSearch,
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
