import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { ApiError } from '@/helpers/apiError';
import type { CurriculumFormValues } from '@/helpers/validations/curriculum.schema';
import { buildPath, ROUTES } from '@/routes/routes';
import { createCurriculum, deleteCurriculum, listCurricula, updateCurriculum } from '@/services/curriculum.service';
import type { Curriculum } from '@/types/curriculum.types';

/** Listado de versiones del pensum: crear, editar datos y eliminar. */
export function useCurriculaAdmin() {
  const navigate = useNavigate();
  const list = useAsyncResource(() => listCurricula(), []);
  const [editing, setEditing] = useState<Curriculum | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Curriculum | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const closeForm = () => {
    setEditing(null);
    setIsCreating(false);
  };

  /** Lanza el error para que el formulario pinte los campos del backend. */
  const submit = async (values: CurriculumFormValues) => {
    if (editing) {
      await updateCurriculum(editing.id, values);
      toast.success('Pensum actualizado');
      closeForm();
      list.reload();
      return;
    }
    const created = await createCurriculum(values);
    toast.success('Pensum creado. Ahora añade sus asignaturas.');
    closeForm();
    navigate(buildPath(ROUTES.adminCurriculumEdit, { id: created.id }));
  };

  const remove = async () => {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await deleteCurriculum(pendingDelete.id);
      toast.success('Pensum eliminado');
      setPendingDelete(null);
      list.reload();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo eliminar el pensum');
    } finally {
      setIsDeleting(false);
    }
  };

  return { list, editing, isCreating, pendingDelete, isDeleting, setEditing, setIsCreating, setPendingDelete, submit, remove, closeForm };
}
