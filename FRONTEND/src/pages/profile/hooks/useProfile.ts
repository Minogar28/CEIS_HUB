import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { ApiError } from '@/helpers/apiError';
import { downloadCredential } from '@/helpers/credentialImage';
import { applyServerErrors } from '@/helpers/formErrors';
import { slugify } from '@/helpers/utils';
import { fetchCurrentUser, removeAvatar, updateProfile, uploadAvatar } from '@/services/auth.service';
import type { User } from '@/types/auth.types';
import { profileSchema, type ProfileFormValues } from '../helpers/profile.schema';
import { toCredential } from '../helpers/profile';

const toForm = (user: User): ProfileFormValues => ({
  firstName: user.firstName,
  lastName: user.lastName,
  phone: user.phone ?? '',
  semester: user.semester ? String(user.semester) : '',
});

/** Perfil propio: datos, foto y descarga de la credencial. */
export function useProfile(user: User) {
  const { updateUser } = useAuth();
  const [isDownloading, setIsDownloading] = useState(false);
  const form = useForm<ProfileFormValues>({ resolver: zodResolver(profileSchema), values: toForm(user), resetOptions: { keepDirtyValues: true } });

  // El cargo en el CEIS puede haber cambiado desde que se inició la sesión
  useEffect(() => {
    let cancelled = false;
    fetchCurrentUser()
      .then((fresh) => {
        if (!cancelled) updateUser(fresh);
      })
      .catch(() => {
        /* se conserva lo que ya hay en pantalla */
      });
    return () => {
      cancelled = true;
    };
  }, [updateUser]);

  const submit = async (values: ProfileFormValues) => {
    try {
      const updated = await updateProfile({ ...values, semester: values.semester ? Number(values.semester) : null });
      updateUser(updated);
      form.reset(toForm(updated));
      toast.success('Perfil actualizado');
    } catch (error) {
      applyServerErrors(form, error, 'No se pudo guardar tu perfil');
    }
  };

  const changePhoto = async (file: File, onProgress: (percent: number) => void) => {
    const updated = await uploadAvatar(file, onProgress);
    updateUser(updated);
    toast.success('Foto actualizada');
    return { url: updated.avatarUrl ?? '' };
  };

  const clearPhoto = async () => {
    try {
      updateUser(await removeAvatar());
      toast.success('Foto eliminada');
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'No se pudo quitar la foto');
    }
  };

  const credential = toCredential(user);
  const download = async () => {
    if (!credential) return;
    setIsDownloading(true);
    try {
      await downloadCredential(credential, `credencial-ceis-${slugify(user.name)}.png`);
    } catch {
      toast.error('No se pudo generar la credencial. Intenta de nuevo.');
    } finally {
      setIsDownloading(false);
    }
  };

  return { form, submit, changePhoto, clearPhoto, credential, download, isDownloading };
}
