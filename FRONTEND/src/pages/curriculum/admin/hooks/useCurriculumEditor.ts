import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useCrudResource } from '@/hooks/useCrudResource';
import { includesText } from '@/helpers/text';
import { linesToList, type CurriculumFormValues, type SubjectFormValues } from '@/helpers/validations/curriculum.schema';
import { createSubject, deleteSubject, getCurriculum, updateCurriculum, updateSubject } from '@/services/curriculum.service';
import type { Curriculum, KnowledgeArea, Subject } from '@/types/curriculum.types';

const toPayload = (values: SubjectFormValues) => ({ ...values, syllabusSummary: linesToList(values.syllabusSummary) });

/**
 * Editor de una versión del pensum. Cada operación del backend devuelve el
 * pensum completo, así que la respuesta reemplaza la copia local sin recargar.
 */
export function useCurriculumEditor(id: string) {
  const resource = useAsyncResource(() => getCurriculum(id), [id]);
  const [latest, setLatest] = useState<Curriculum | null>(null);
  const curriculum = latest?.id === id ? latest : resource.data;
  const subjects = useMemo(() => curriculum?.subjects ?? [], [curriculum]);

  const [search, setSearch] = useState('');
  const [semester, setSemester] = useState<'all' | string>('all');
  const [area, setArea] = useState<KnowledgeArea | 'all'>('all');

  const subjectCrud = useCrudResource<Subject>({
    destroy: async (subject) => setLatest(await deleteSubject(id, subject.id!)),
    onDeleted: () => {}, // la respuesta ya trae el pensum sin la asignatura
    deletedMessage: () => 'Asignatura eliminada',
    deleteErrorMessage: 'No se pudo eliminar la asignatura',
  });
  const { editing: editingSubject, closeForm: closeSubjectForm } = subjectCrud;
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const filtered = useMemo(() => {
    return subjects.filter(
      (s) =>
        (semester === 'all' || s.semester === Number(semester)) &&
        (area === 'all' || s.area === area) &&
        includesText(search, s.name, s.code)
    );
  }, [subjects, search, semester, area]);

  const submitSubject = async (values: SubjectFormValues) => {
    const updated = editingSubject?.id
      ? await updateSubject(id, editingSubject.id, toPayload(values))
      : await createSubject(id, toPayload(values));
    setLatest(updated);
    toast.success(editingSubject ? 'Asignatura actualizada' : 'Asignatura añadida');
    closeSubjectForm();
  };

  const submitInfo = async (values: CurriculumFormValues) => {
    const updated = await updateCurriculum(id, values);
    setLatest({ ...updated, subjects });
    toast.success('Datos del pensum actualizados');
    setIsEditingInfo(false);
  };

  const onImported = (updated: Curriculum) => {
    setLatest(updated);
    setIsImporting(false);
  };

  return {
    resource,
    curriculum,
    subjects,
    filtered,
    search,
    setSearch,
    semester,
    setSemester,
    area,
    setArea,
    editingSubject,
    setEditingSubject: subjectCrud.setEditing,
    isCreatingSubject: subjectCrud.isCreating,
    setIsCreatingSubject: subjectCrud.setIsCreating,
    closeSubjectForm,
    submitSubject,
    isEditingInfo,
    setIsEditingInfo,
    submitInfo,
    isImporting,
    setIsImporting,
    onImported,
    pendingDelete: subjectCrud.pendingDelete,
    setPendingDelete: subjectCrud.setPendingDelete,
    isDeleting: subjectCrud.isDeleting,
    removeSubject: subjectCrud.remove,
  };
}
