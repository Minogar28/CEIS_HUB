import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/hooks/useAuth';
import { ModuleSummary } from './components/ModuleSummary';
import { PendingWork } from './components/PendingWork';
import { useDashboard } from './hooks/useDashboard';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const { summary, isLoading, error, reload } = useDashboard();

  const content = () => {
    if (isLoading) {
      return (
        <div className="space-y-6" aria-busy="true" role="status" aria-label="Cargando el resumen">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      );
    }
    if (error) {
      return (
        <Card role="alert" className="p-0 sm:p-0">
          <EmptyState
            icon={<AlertTriangle className="h-6 w-6" />}
            title="No pudimos cargar el resumen"
            description={error.message}
            action={
              <Button variant="outline" size="sm" onClick={reload}>
                Reintentar
              </Button>
            }
          />
        </Card>
      );
    }
    if (summary.isEmpty) {
      return (
        <Card className="text-center py-12">
          <p className="text-sm font-semibold text-fg">Tu cuenta aún no administra módulos</p>
          <p className="text-sm text-fg-muted mt-1.5 max-w-md mx-auto">
            Solicita a un administrador del CEIS que te asigne un rol con los permisos que necesitas.
          </p>
        </Card>
      );
    }
    return (
      <div className="space-y-8">
        <PendingWork pending={summary.pending} upToDate={summary.upToDate} />
        <ModuleSummary groups={summary.groups} />
      </div>
    );
  };

  return (
    <>
      <PageHeader
        title={`Hola, ${user?.firstName?.split(' ')[0] || 'bienvenido'}`}
        description="Lo que espera tu respuesta y el resumen de los módulos que administras."
      />

      {content()}

      <p className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-1.5 border-t border-border pt-4 text-sm text-fg-muted">
        <span className="font-semibold text-fg">Tu acceso:</span>
        {user?.isSuperadmin ? (
          <Badge variant="primary">Superadministrador · acceso total</Badge>
        ) : (
          user?.roles.map((role) => (
            <Badge key={role.id} variant="primary">
              {role.name}
            </Badge>
          ))
        )}
        <span>
          {user?.isSuperadmin
            ? 'Tu cuenta omite la verificación de permisos y puede administrar todos los módulos.'
            : `${user?.permissions.length ?? 0} permisos activos.`}
        </span>
      </p>
    </>
  );
};

export default AdminDashboard;
