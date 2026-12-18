import { useState } from 'react';
import { toast } from 'sonner';
import { ApiError } from '@/helpers/apiError';
import { PERMISSIONS } from '@/helpers/permissions';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { usePermissions } from '@/hooks/usePermissions';
import {
  closeForm,
  createForm,
  deleteForm,
  listForms,
  publishForm,
  reopenForm,
  syncFormResponses,
  updateForm,
  type ListFormsParams,
} from '@/services/forms.service';
import type { FormDefinition, FormPayload } from '@/types/forms.types';

const errorText = (error: unknown, fallback: string) => (error instanceof ApiError ? error.message : fallback);

/** Formularios del panel y sus acciones contra Google Forms. */
export function useForms() {
  const { hasPermission } = usePermissions();
  const can = {
    create: hasPermission(PERMISSIONS.FORMS_CREATE),
    update: hasPermission(PERMISSIONS.FORMS_UPDATE),
    remove: hasPermission(PERMISSIONS.FORMS_DELETE),
    publish: hasPermission(PERMISSIONS.FORMS_PUBLISH),
  };
  const list = usePaginatedList<FormDefinition, ListFormsParams>(listForms, { sortBy: 'updatedAt', sortDir: 'desc' });
  const [editing, setEditing] = useState<FormDefinition | 'new' | null>(null);
  const [deleting, setDeleting] = useState<FormDefinition | null>(null);
  const [working, setWorking] = useState<string | null>(null);

  /** Guarda y, si se pide, publica en el mismo paso. */
  const save = async (payload: FormPayload, andPublish: boolean) => {
    try {
      const saved = editing && editing !== 'new' ? await updateForm(editing.id, payload) : await createForm(payload);
      if (andPublish) {
        await publishForm(saved.id);
        toast.success('Formulario publicado en Google Forms.');
      } else {
        toast.success('Formulario guardado.');
      }
      setEditing(null);
      list.refresh();
      return true;
    } catch (error) {
      toast.error(errorText(error, 'No se pudo guardar el formulario.'));
      list.refresh();
      return false;
    }
  };

  const act = async (form: FormDefinition, action: (id: string) => Promise<FormDefinition>, success: string) => {
    setWorking(form.id);
    try {
      await action(form.id);
      toast.success(success);
      list.refresh();
    } catch (error) {
      toast.error(errorText(error, 'Google Forms no respondió. Inténtalo de nuevo.'));
    } finally {
      setWorking(null);
    }
  };

  const copyLink = async (form: FormDefinition) => {
    if (!form.responderUrl) return;
    try {
      await navigator.clipboard.writeText(form.responderUrl);
      toast.success('Enlace copiado.');
    } catch {
      toast.error('No se pudo copiar. Abre el formulario y copia la dirección.');
    }
  };

  const remove = async () => {
    if (!deleting) return;
    try {
      await deleteForm(deleting.id);
      toast.success('Formulario eliminado del panel.');
      setDeleting(null);
      list.refresh();
    } catch (error) {
      toast.error(errorText(error, 'No se pudo eliminar.'));
    }
  };

  return {
    list,
    can,
    editing,
    setEditing,
    deleting,
    setDeleting,
    working,
    save,
    remove,
    copyLink,
    publish: (f: FormDefinition) => act(f, publishForm, f.googleFormId ? 'Cambios publicados en Google Forms.' : 'Formulario publicado en Google Forms.'),
    close: (f: FormDefinition) => act(f, closeForm, 'El formulario ya no acepta respuestas.'),
    reopen: (f: FormDefinition) => act(f, reopenForm, 'El formulario vuelve a aceptar respuestas.'),
    syncResponses: (f: FormDefinition) => act(f, syncFormResponses, 'Respuestas actualizadas.'),
  };
}
