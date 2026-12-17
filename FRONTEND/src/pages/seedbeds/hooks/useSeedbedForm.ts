import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { createSeedbed, getSeedbed, updateSeedbed } from '@/services/seedbed.service';
import { uploadPendingAttachments } from '@/services/media.service';
import { seedbedSchema, type SeedbedFormValues } from '@/helpers/validations/seedbed.schema';
import { usePermissions } from '@/hooks/usePermissions';
import { useSeedbedPolicy } from '@/hooks/useSeedbedPolicy';
import { PERMISSIONS } from '@/helpers/permissions';
import { ROUTES } from '@/routes/routes';
import { ApiError } from '@/helpers/apiError';
import type { Seedbed, SeedbedTutor } from '@/types/seedbeds.types';
import { EMPTY_SEEDBED_FORM, toFormValues, toPayload } from '../helpers/seedbedForm';

/**
 * Formulario de creación/edición de semillero: carga el registro, aplica la
 * capa fina de la política de tutores y envía el payload a la API.
 */
export function useSeedbedForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const [isLoading, setIsLoading] = useState(isEditing);
  const [seedbed, setSeedbed] = useState<Seedbed | null>(null);
  /** Adjuntos elegidos antes de crear el semillero; se suben al guardar. */
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [tutors, setTutors] = useState<SeedbedTutor[]>([]);

  const { hasPermission } = usePermissions();
  const { canManage } = useSeedbedPolicy(seedbed);
  // Asignar tutores sigue siendo decisión del admin/CEIS, no del propio tutor.
  const canEditTutors = hasPermission(PERMISSIONS.SEEDBEDS_UPDATE);

  const form = useForm<SeedbedFormValues>({
    resolver: zodResolver(seedbedSchema),
    defaultValues: EMPTY_SEEDBED_FORM,
  });

  useEffect(() => {
    if (!id) return;
    getSeedbed(id)
      .then((loaded) => {
        setSeedbed(loaded);
        setTutors(loaded.tutors);
        form.reset(toFormValues(loaded));
      })
      .catch((error) => {
        toast.error(error instanceof ApiError ? error.message : 'No se pudo cargar el semillero');
        navigate(ROUTES.adminSeedbeds, { replace: true });
      })
      .finally(() => setIsLoading(false));
  }, [id, form, navigate]);

  // Capa fina de la política: la ruta ya dejó pasar a cualquiera con
  // seedbeds.update O seedbeds.manage_own (capa gruesa); aquí, con el registro
  // ya cargado, se verifica que realmente sea DUEÑO de este semillero concreto.
  useEffect(() => {
    if (!isLoading && seedbed && !canManage) {
      navigate(ROUTES.forbidden, { replace: true });
    }
  }, [isLoading, seedbed, canManage, navigate]);

  const submit = async (values: SeedbedFormValues) => {
    try {
      const payload = toPayload(values, tutors);
      if (id) {
        await updateSeedbed(id, payload);
        toast.success('Semillero actualizado');
      } else {
        const created = await createSeedbed(payload);
        const failed = pendingFiles.length ? await uploadPendingAttachments('seedbeds', created.id, pendingFiles) : 0;
        if (failed) toast.warning(`Semillero creado, pero ${failed} adjunto(s) no se pudieron subir. Edítalo para reintentar.`);
        else toast.success('Semillero creado');
      }
      navigate(ROUTES.adminSeedbeds);
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;
      if (apiError?.fields) {
        Object.entries(apiError.fields).forEach(([field, message]) => {
          if (field in values) form.setError(field as keyof SeedbedFormValues, { message });
        });
      }
      toast.error(apiError?.message ?? 'No se pudo guardar el semillero');
    }
  };

  return {
    id,
    isEditing,
    isLoading,
    seedbed,
    setSeedbed,
    tutors,
    setTutors,
    canManage,
    canEditTutors,
    form,
    submit,
    pendingFiles,
    setPendingFiles,
  };
}
