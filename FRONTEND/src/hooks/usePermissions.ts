import { useAuth } from '@/hooks/useAuth';

/**
 * Atajo a las comprobaciones de permisos del AuthContext.
 *
 * Recordatorio: esto solo decide qué se pinta. La autorización real la impone
 * el backend en cada endpoint.
 */
export function usePermissions() {
  const { hasPermission, hasAnyPermission, hasRole, user } = useAuth();
  return {
    hasPermission,
    hasAnyPermission,
    hasRole,
    isSuperadmin: Boolean(user?.isSuperadmin),
    permissions: user?.permissions ?? [],
  };
}
