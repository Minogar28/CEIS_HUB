import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileText } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { PERMISSIONS } from '@/helpers/permissions';
import { ROUTES } from '@/routes/routes';
import { useDashboard } from './hooks/useDashboard';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const { hasPermission } = usePermissions();
  const { visibleCards, counts, isLoading } = useDashboard();

  return (
    <>
      <PageHeader
        title={`Hola, ${user?.firstName?.split(' ')[0] || 'bienvenido'}`}
        description="Resumen de los módulos que administras en CEIS HUB."
      />

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-busy="true">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
      ) : visibleCards.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-sm font-semibold text-fg">Tu cuenta aún no administra módulos</p>
          <p className="text-xs text-fg-muted mt-1.5 max-w-md mx-auto">
            Solicita a un administrador del CEIS que te asigne un rol con los permisos que necesitas.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {visibleCards.map((card) => (
            <Link key={card.key} to={card.to}>
              <Card className="p-5 h-full hover:border-ceis-primary/40 transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-ceis-primary/10 text-ceis-primary flex items-center justify-center">
                    <card.icon className="w-5 h-5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-fg-subtle" />
                </div>
                <p className="text-3xl font-extrabold text-fg tabular-nums leading-none mb-1">
                  {counts[card.key] ?? '—'}
                </p>
                <p className="text-sm font-semibold text-fg">{card.label}</p>
                <p className="text-xs text-fg-muted mt-0.5">{card.hint}</p>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        <Card className="p-5">
          <h3 className="text-sm font-bold text-fg mb-1">Tu acceso</h3>
          <p className="text-xs text-fg-muted mb-4">
            Roles asignados a tu cuenta y permisos efectivos.
          </p>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {user?.isSuperadmin ? (
              <Badge variant="primary">Superadministrador · acceso total</Badge>
            ) : (
              user?.roles.map((role) => (
                <Badge key={role.id} variant="primary">
                  {role.name}
                </Badge>
              ))
            )}
          </div>
          <p className="text-xs text-fg-muted">
            {user?.isSuperadmin
              ? 'Tu cuenta omite la verificación de permisos y puede administrar todos los módulos.'
              : `${user?.permissions.length ?? 0} permisos activos.`}
          </p>
        </Card>

        {hasPermission(PERMISSIONS.DOCUMENTS_READ) && (
          <Link to={ROUTES.adminDocuments}>
            <Card className="p-5 h-full hover:border-ceis-primary/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-ceis-primary/10 text-ceis-primary flex items-center justify-center mb-4">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-fg mb-1">Gestión documental</h3>
              <p className="text-xs text-fg-muted">
                Estatutos, actas y reglamentos del consejo, sincronizados con el Drive institucional.
              </p>
            </Card>
          </Link>
        )}
      </div>
    </>
  );
};

export default AdminDashboard;
