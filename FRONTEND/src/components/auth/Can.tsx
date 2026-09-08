import React from 'react';
import { usePermissions } from '@/hooks/usePermissions';

export interface CanProps {
  /** Permiso requerido, p. ej. "seedbeds.create". */
  do?: string;
  /** Alternativa: basta con tener alguno de estos permisos. */
  any?: string[];
  /** Qué renderizar cuando no hay permiso. Por defecto, nada. */
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Renderiza a sus hijos solo si el usuario tiene el permiso indicado.
 *
 *   <Can do={PERMISSIONS.SEEDBEDS_CREATE}>
 *     <Button>Nuevo semillero</Button>
 *   </Can>
 */
export const Can: React.FC<CanProps> = ({ do: permission, any, fallback = null, children }) => {
  const { hasPermission, hasAnyPermission } = usePermissions();

  const allowed = permission
    ? hasPermission(permission)
    : any
      ? hasAnyPermission(any)
      : false;

  return <>{allowed ? children : fallback}</>;
};

export default Can;
