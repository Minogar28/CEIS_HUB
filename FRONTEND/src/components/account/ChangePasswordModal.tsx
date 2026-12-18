import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { applyServerErrors } from '@/helpers/formErrors';
import { changePasswordSchema, type ChangePasswordFormValues } from '@/helpers/validations/auth.schema';
import { changePassword } from '@/services/auth.service';

/**
 * Se monta al abrirse: el formulario siempre empieza vacío. Con `required` (primer ingreso con el
 * código estudiantil como clave) no se puede cerrar sin cambiarla.
 */
export const ChangePasswordModal: React.FC<{ onClose: () => void; required?: boolean }> = ({ onClose, required = false }) => {
  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', password: '', confirmPassword: '' },
  });
  const { errors, isSubmitting } = form.formState;

  const submit = async ({ currentPassword, password }: ChangePasswordFormValues) => {
    try {
      await changePassword({ currentPassword, password });
      toast.success('Contraseña actualizada. Cerramos tus otras sesiones.');
      onClose();
    } catch (error) {
      applyServerErrors(form, error, 'No se pudo cambiar la contraseña');
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      dismissible={!required && !isSubmitting}
      title={required ? 'Crea tu contraseña' : 'Cambiar contraseña'}
      description={
        required
          ? 'Entraste con tu código estudiantil, que es tu contraseña inicial. Escríbelo como contraseña actual y elige una nueva.'
          : 'Al guardarla se cerrará tu sesión en los demás dispositivos.'
      }
      footer={
        <>
          {!required && (
            <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
              Cancelar
            </Button>
          )}
          <Button type="submit" form="change-password" size="sm" isLoading={isSubmitting}>
            Guardar contraseña
          </Button>
        </>
      }
    >
      <form id="change-password" className="space-y-4" onSubmit={form.handleSubmit(submit)} noValidate>
        <Input label="Contraseña actual" type="password" autoComplete="current-password" error={errors.currentPassword?.message} {...form.register('currentPassword')} />
        <Input
          label="Contraseña nueva"
          type="password"
          autoComplete="new-password"
          helperText="Mínimo 8 caracteres, con mayúscula, minúscula y número"
          error={errors.password?.message}
          {...form.register('password')}
        />
        <Input label="Repite la contraseña nueva" type="password" autoComplete="new-password" error={errors.confirmPassword?.message} {...form.register('confirmPassword')} />
      </form>
    </Modal>
  );
};
