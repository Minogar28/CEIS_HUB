import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useCrudResource } from '@/hooks/useCrudResource';
import type { CurriculumFormValues } from '@/helpers/validations/curriculum.schema';
import { buildPath, ROUTES } from '@/routes/routes';
import { createCurriculum, deleteCurriculum, listCurricula, updateCurriculum } from '@/services/curriculum.service';
import type { Curriculum } from '@/types/curriculum.types';

/** Listado de versiones del pensum: crear, editar datos y eliminar. */
export function useCurriculaAdmin() {
  const navigate = useNavigate();
  const list = useAsyncResource(() => listCurricula(), []);
  const crud = useCrudResource<Curriculum>({
    destroy: (curriculum) => deleteCurriculum(curriculum.id),
    onDeleted: list.reload,
    deletedMessage: () => 'Pensum eliminado',
    deleteErrorMessage: 'No se pudo eliminar el pensum',
  });
  const { editing, closeForm } = crud;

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

  return { ...crud, list, submit };
}
