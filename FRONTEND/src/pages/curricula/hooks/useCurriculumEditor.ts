import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { ApiError } from '@/helpers/apiError';
import { linesToList, type CurriculumFormValues, type SubjectFormValues } from '@/helpers/validations/curriculum.schema';
import { createSubject, deleteSubject, getCurriculum, updateCurriculum, updateSubject } from '@/services/curriculum.service';
import type { Curriculum, KnowledgeArea, Subject } from '@/types/curriculum.types';

const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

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

  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [isCreatingSubject, setIsCreatingSubject] = useState(false);
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Subject | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filtered = useMemo(() => {
    const needle = normalize(search.trim());
    return subjects.filter(
      (s) =>
        (semester === 'all' || s.semester === Number(semester)) &&
        (area === 'all' || s.area === area) &&
        (!needle || normalize(s.name).includes(needle) || normalize(s.code).includes(needle))
    );
  }, [subjects, search, semester, area]);

  const closeSubjectForm = () => {
    setEditingSubject(null);
    setIsCreatingSubject(false);
  };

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

  const removeSubject = async () => {
    if (!pendingDelete?.id) return;
    setIsDeleting(true);
    try {
      setLatest(await deleteSubject(id, pendingDelete.id));
      toast.success('Asignatura eliminada');
      setPendingDelete(null);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo eliminar la asignatura');
    } finally {
      setIsDeleting(false);
    }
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
    setEditingSubject,
    isCreatingSubject,
    setIsCreatingSubject,
    closeSubjectForm,
    submitSubject,
    isEditingInfo,
    setIsEditingInfo,
    submitInfo,
    isImporting,
    setIsImporting,
    onImported,
    pendingDelete,
    setPendingDelete,
    isDeleting,
    removeSubject,
  };
}
