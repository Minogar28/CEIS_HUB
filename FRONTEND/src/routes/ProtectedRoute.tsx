import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/routes';
import { Spinner } from '@/components/ui/Spinner';

export interface ProtectedRouteProps {
  /** Permiso exigido para entrar; sin él se redirige a /403. */
  permission?: string;
  /** Alternativa: basta con alguno de estos permisos. */
  anyPermission?: string[];
  children?: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  permission,
  anyPermission,
  children,
}) => {
  const { isAuthenticated, isLoading, hasPermission, hasAnyPermission } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-2">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Se recuerda el destino para volver tras el login
    return <Navigate to={ROUTES.login} replace state={{ from: location.pathname }} />;
  }

  const allowed =
    (!permission || hasPermission(permission)) &&
    (!anyPermission || hasAnyPermission(anyPermission));

  if (!allowed) {
    return <Navigate to={ROUTES.forbidden} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;
