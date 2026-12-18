import React, { useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Textarea';
import { cn } from '@/helpers/utils';
import { useAuth } from '@/hooks/useAuth';
import { RESERVED_PERMISSIONS, ROLE_MANAGER_SLUGS, type PermissionKey, type PermissionModule } from '@/helpers/permissions';
import type { Role } from '@/types/security.types';
import { ApiError } from '@/helpers/apiError';

export interface RoleFormValues {
  name: string;
  description: string;
  permissions: PermissionKey[];
}

export interface RoleFormModalProps {
  /** null = creación. */
  role: Role | null;
  catalog: PermissionModule[];
  onClose: () => void;
  onSubmit: (values: RoleFormValues) => Promise<void>;
}

const EMPTY: RoleFormValues = { name: '', description: '', permissions: [] };

/**
 * El componente se monta al abrirse (la página lo renderiza condicionalmente),
 * por lo que el estado inicial se toma del rol sin necesidad de un efecto.
 */
export const RoleFormModal: React.FC<RoleFormModalProps> = ({
  role,
  catalog,
  onClose,
  onSubmit,
}) => {
  const [values, setValues] = useState<RoleFormValues>(() =>
    role
      ? { name: role.name, description: role.description, permissions: [...role.permissions] }
      : EMPTY
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { hasPermission } = useAuth();
  /** Mismas reglas que el backend: lo que el rol ya tenía se puede conservar. */
  const canGrant = (key: PermissionKey) =>
    Boolean(role?.permissions.includes(key)) ||
    (hasPermission(key) && (!RESERVED_PERMISSIONS.includes(key) || ROLE_MANAGER_SLUGS.includes(role?.slug ?? '')));

  const selected = useMemo(() => new Set(values.permissions), [values.permissions]);

  const togglePermission = (key: PermissionKey) => {
    setValues((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(key)
        ? prev.permissions.filter((p) => p !== key)
        : [...prev.permissions, key],
    }));
  };

  const toggleModule = (module: PermissionModule) => {
    const keys = module.permissions.map((p) => p.key).filter(canGrant);
    const allSelected = keys.every((k) => selected.has(k));
    setValues((prev) => ({
      ...prev,
      permissions: allSelected
        ? prev.permissions.filter((p) => !keys.includes(p))
        : Array.from(new Set([...prev.permissions, ...keys])),
    }));
  };

  const handleSubmit = async () => {
    const nextErrors: Record<string, string> = {};
    if (values.name.trim().length < 3) nextErrors.name = 'El nombre debe tener al menos 3 caracteres';
    if (values.description.trim().length < 5) {
      nextErrors.description = 'Describe brevemente para qué sirve este rol';
    }
    if (values.permissions.length === 0) {
      nextErrors.permissions = 'Selecciona al menos un permiso';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await onSubmit({ ...values, name: values.name.trim(), description: values.description.trim() });
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;
      if (apiError?.fields) setErrors(apiError.fields);
      toast.error(apiError?.message ?? 'No se pudo guardar el rol');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      dismissible={!isSubmitting}
      title={role ? `Editar rol: ${role.name}` : 'Nuevo rol'}
      description="Marca las acciones que este rol podrá realizar en cada módulo."
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit} isLoading={isSubmitting}>
            {role ? 'Guardar cambios' : 'Crear rol'}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Nombre del rol"
            placeholder="Coordinador de semilleros"
            value={values.name}
            error={errors.name}
            disabled={role?.isSystem}
            helperText={role?.isSystem ? 'Los roles del sistema no se renombran' : undefined}
            onChange={(e) => setValues((prev) => ({ ...prev, name: e.target.value }))}
          />
          <Textarea
            label="Descripción"
            placeholder="Qué puede hacer quien tenga este rol"
            rows={2}
            maxLength={160}
            showCount
            value={values.description}
            error={errors.description}
            onChange={(e) => setValues((prev) => ({ ...prev, description: e.target.value }))}
            className="min-h-0"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-fg-muted">
              Matriz de permisos
            </h3>
            <span className="text-xs text-fg-muted tabular-nums">
              {values.permissions.length} seleccionados
            </span>
          </div>
          {errors.permissions && (
            <p className="text-xs text-rose-500 font-medium mb-2">{errors.permissions}</p>
          )}

          <div className="space-y-3">
            {catalog.map((module) => {
              const keys = module.permissions.map((p) => p.key).filter(canGrant);
              const allSelected = keys.length > 0 && keys.every((k) => selected.has(k));
              const someSelected = !allSelected && keys.some((k) => selected.has(k));

              return (
                <div key={module.module} className="border border-border rounded-2xl overflow-hidden">
                  <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-surface-2 border-b border-border">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-fg">{module.label}</p>
                      <p className="text-xs text-fg-muted truncate">{module.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleModule(module)}
                      disabled={keys.length === 0}
                      className={cn(
                        'shrink-0 text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors cursor-pointer disabled:invisible',
                        allSelected
                          ? 'bg-ceis-primary/10 text-ceis-primary'
                          : someSelected
                            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                            : 'text-fg-muted hover:bg-surface-3 hover:text-fg'
                      )}
                    >
                      {allSelected ? 'Quitar todos' : 'Seleccionar todos'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4">
                    {module.permissions.map((permission) => (
                      <label
                        key={permission.key}
                        title={canGrant(permission.key) ? undefined : 'No puedes conceder este permiso'}
                        className="flex items-start gap-2.5 px-4 py-2.5 cursor-pointer hover:bg-surface-2 transition-colors has-disabled:cursor-not-allowed has-disabled:opacity-60"
                      >
                        <input
                          type="checkbox"
                          checked={selected.has(permission.key)}
                          disabled={!canGrant(permission.key)}
                          onChange={() => togglePermission(permission.key)}
                          className="mt-0.5 w-4 h-4 shrink-0 rounded border-border-strong text-ceis-primary focus:ring-ceis-primary/40 cursor-pointer accent-ceis-primary"
                        />
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-fg">
                            {permission.label}
                          </span>
                          <span className="block text-xs text-fg-muted">
                            {permission.description}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {role?.isSystem && (
          <p className="flex items-start gap-2 text-xs text-fg-muted bg-surface-3 rounded-xl p-3">
            <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            Este es un rol del sistema: puedes ajustar sus permisos y descripción, pero no
            renombrarlo ni eliminarlo.
          </p>
        )}
      </div>
    </Modal>
  );
};

export default RoleFormModal;
