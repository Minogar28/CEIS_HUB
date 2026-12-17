import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { cn } from '@/helpers/utils';
import { INSTITUTIONAL_DOMAIN } from '@/helpers/validations/auth.schema';
import type { Role, UserAccount, UserStatus } from '@/types/security.types';
import { ApiError } from '@/helpers/apiError';

export interface UserFormValues {
  firstName: string;
  lastName: string;
  email: string;
  studentCode: string;
  semester: number;
  status: UserStatus;
  roleIds: string[];
}

export interface UserFormModalProps {
  /** null = creación. */
  user: UserAccount | null;
  roles: Role[];
  onClose: () => void;
  onSubmit: (values: UserFormValues) => Promise<void>;
}

const STATUS_OPTIONS = [
  { value: 'active', label: 'Activo' },
  { value: 'inactive', label: 'Inactivo' },
];

const SEMESTER_OPTIONS = Array.from({ length: 10 }, (_, i) => ({
  value: String(i + 1),
  label: `Semestre ${i + 1}`,
}));

const EMPTY: UserFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  studentCode: '',
  semester: 1,
  status: 'active',
  roleIds: [],
};

/**
 * El componente se monta al abrirse (la página lo renderiza condicionalmente),
 * por lo que el estado inicial se toma de la cuenta sin necesidad de un efecto.
 */
export const UserFormModal: React.FC<UserFormModalProps> = ({
  user,
  roles,
  onClose,
  onSubmit,
}) => {
  const [values, setValues] = useState<UserFormValues>(() =>
    user
      ? {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          studentCode: user.studentCode ?? '',
          semester: user.semester ?? 1,
          status: user.status,
          roleIds: user.roles.map((r) => r.id),
        }
      : EMPTY
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleRole = (roleId: string) => {
    setValues((prev) => ({
      ...prev,
      roleIds: prev.roleIds.includes(roleId)
        ? prev.roleIds.filter((id) => id !== roleId)
        : [...prev.roleIds, roleId],
    }));
  };

  const handleSubmit = async () => {
    const nextErrors: Record<string, string> = {};
    if (values.firstName.trim().length < 2) nextErrors.firstName = 'Ingresa los nombres';
    if (values.lastName.trim().length < 2) nextErrors.lastName = 'Ingresa los apellidos';
    if (!values.email.toLowerCase().endsWith(INSTITUTIONAL_DOMAIN)) {
      nextErrors.email = `Debe ser un correo institucional (${INSTITUTIONAL_DOMAIN})`;
    }
    if (values.studentCode && !/^\d{8,12}$/.test(values.studentCode)) {
      nextErrors.studentCode = 'El código debe tener entre 8 y 12 dígitos';
    }
    if (values.roleIds.length === 0) nextErrors.roleIds = 'Asigna al menos un rol';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        ...values,
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim().toLowerCase(),
      });
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;
      if (apiError?.fields) setErrors(apiError.fields);
      toast.error(apiError?.message ?? 'No se pudo guardar el usuario');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      dismissible={!isSubmitting}
      title={user ? `Editar usuario: ${user.name}` : 'Nuevo usuario'}
      description={
        user
          ? 'Actualiza los datos de la cuenta y los roles asignados.'
          : 'Se enviará un correo para que la persona defina su contraseña.'
      }
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit} isLoading={isSubmitting}>
            {user ? 'Guardar cambios' : 'Crear usuario'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Nombres"
            placeholder="Ana María"
            value={values.firstName}
            error={errors.firstName}
            onChange={(e) => setValues((prev) => ({ ...prev, firstName: e.target.value }))}
          />
          <Input
            label="Apellidos"
            placeholder="Rodríguez Pérez"
            value={values.lastName}
            error={errors.lastName}
            onChange={(e) => setValues((prev) => ({ ...prev, lastName: e.target.value }))}
          />
        </div>

        <Input
          label="Correo institucional"
          type="email"
          placeholder={`usuario${INSTITUTIONAL_DOMAIN}`}
          value={values.email}
          error={errors.email}
          onChange={(e) => setValues((prev) => ({ ...prev, email: e.target.value }))}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Código estudiantil"
            inputMode="numeric"
            placeholder="0222010045"
            value={values.studentCode}
            error={errors.studentCode}
            onChange={(e) => setValues((prev) => ({ ...prev, studentCode: e.target.value }))}
          />
          <Select
            label="Semestre"
            options={SEMESTER_OPTIONS}
            value={String(values.semester)}
            onChange={(e) => setValues((prev) => ({ ...prev, semester: Number(e.target.value) }))}
          />
          <Select
            label="Estado"
            options={STATUS_OPTIONS}
            value={values.status}
            disabled={user?.isSuperadmin}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, status: e.target.value as UserStatus }))
            }
          />
        </div>

        <div>
          <p className="text-xs font-semibold text-fg mb-2">Roles asignados</p>
          {errors.roleIds && (
            <p className="text-xs text-rose-500 font-medium mb-2">{errors.roleIds}</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {roles.map((role) => {
              const checked = values.roleIds.includes(role.id);
              return (
                <label
                  key={role.id}
                  className={cn(
                    'flex items-start gap-2.5 p-3 rounded-xl border transition-colors cursor-pointer',
                    checked
                      ? 'border-ceis-primary/40 bg-ceis-primary/5'
                      : 'border-border hover:bg-surface-2'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleRole(role.id)}
                    className="mt-0.5 w-4 h-4 shrink-0 rounded cursor-pointer accent-ceis-primary"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-fg">{role.name}</span>
                    <span className="block text-xs text-fg-muted line-clamp-2">
                      {role.description}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {user?.isSuperadmin && (
          <p className="text-xs text-fg-muted bg-surface-3 rounded-xl p-3">
            Esta es la cuenta de superadministrador: conserva acceso total a todos los módulos y no
            puede desactivarse ni eliminarse desde el panel.
          </p>
        )}
      </div>
    </Modal>
  );
};

export default UserFormModal;
