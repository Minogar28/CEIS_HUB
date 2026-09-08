import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileText, FlaskConical, Inbox, ShieldCheck, Users } from 'lucide-react';
import { PageHeader } from '@/layouts/DashboardLayout';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { listSeedbeds, listApplications } from '@/services/seedbedService';
import { listUsers } from '@/services/userService';
import { listRoles } from '@/services/roleService';
import { PERMISSIONS } from '@/lib/permissions';
import { ROUTES } from '@/routes/routes';

interface StatCard {
  key: string;
  label: string;
  hint: string;
  icon: React.ReactNode;
  to: string;
  permission?: string;
  /** Alternativa: basta con tener alguno de estos permisos. */
  anyPermission?: string[];
  /** Carga el número; undefined mientras no responda. */
  load: () => Promise<number>;
}

const STAT_CARDS: StatCard[] = [
  {
    key: 'seedbeds',
    label: 'Semilleros',
    hint: 'Registrados en la plataforma',
    icon: <FlaskConical className="w-5 h-5" />,
    to: ROUTES.adminSeedbeds,
    permission: PERMISSIONS.SEEDBEDS_READ,
    load: () => listSeedbeds({ limit: 1 }).then((r) => r.total),
  },
  {
    key: 'applications',
    label: 'Postulaciones pendientes',
    hint: 'Esperando revisión',
    icon: <Inbox className="w-5 h-5" />,
    to: ROUTES.adminApplications,
    // Acceso global o tutor viendo el total de su propio semillero
    anyPermission: [PERMISSIONS.SEEDBEDS_MANAGE_APPLICATIONS, PERMISSIONS.SEEDBEDS_MANAGE_OWN],
    load: () => listApplications({ limit: 1, status: 'pendiente' }).then((r) => r.total),
  },
  {
    key: 'users',
    label: 'Usuarios',
    hint: 'Cuentas registradas',
    icon: <Users className="w-5 h-5" />,
    to: ROUTES.adminUsers,
    permission: PERMISSIONS.USERS_READ,
    load: () => listUsers({ limit: 1 }).then((r) => r.total),
  },
  {
    key: 'roles',
    label: 'Roles',
    hint: 'Perfiles de permisos',
    icon: <ShieldCheck className="w-5 h-5" />,
    to: ROUTES.adminRoles,
    permission: PERMISSIONS.ROLES_READ,
    load: () => listRoles({ limit: 1 }).then((r) => r.total),
  },
];

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const { hasPermission, hasAnyPermission } = usePermissions();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  const visibleCards = STAT_CARDS.filter(
    (card) =>
      (!card.permission || hasPermission(card.permission)) &&
      (!card.anyPermission || hasAnyPermission(card.anyPermission))
  );

  useEffect(() => {
    let cancelled = false;

    // Cada tarjeta falla de forma independiente: un módulo caído no vacía el resto
    Promise.all(
      visibleCards.map((card) =>
        card
          .load()
          .then((value) => [card.key, value] as const)
          .catch(() => [card.key, NaN] as const)
      )
    )
      .then((entries) => {
        if (cancelled) return;
        setCounts(Object.fromEntries(entries.filter(([, v]) => !Number.isNaN(v))));
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // Los permisos no cambian sin recargar la sesión
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <PageHeader
        title={`Hola, ${user?.name.split(' ')[0] ?? 'bienvenido'}`}
        description="Resumen de los módulos que administras en CEIS HUB."
      />

      {visibleCards.length === 0 ? (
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
                    {card.icon}
                  </div>
                  <ArrowRight className="w-4 h-4 text-fg-subtle" />
                </div>
                {isLoading ? (
                  <Skeleton className="h-8 w-16 mb-1" />
                ) : (
                  <p className="text-3xl font-extrabold text-fg tabular-nums leading-none mb-1">
                    {counts[card.key] ?? '—'}
                  </p>
                )}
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
