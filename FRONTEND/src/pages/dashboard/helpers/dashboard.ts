import type { LucideIcon } from 'lucide-react';
import { FlaskConical, Inbox, ShieldCheck, Users } from 'lucide-react';
import { listSeedbeds, listApplications } from '@/services/seedbed.service';
import { listUsers } from '@/services/user.service';
import { listRoles } from '@/services/role.service';
import { PERMISSIONS } from '@/helpers/permissions';
import { ROUTES } from '@/routes/routes';

export interface StatCard {
  key: string;
  label: string;
  hint: string;
  icon: LucideIcon;
  to: string;
  permission?: string;
  /** Alternativa: basta con tener alguno de estos permisos. */
  anyPermission?: string[];
  /** Carga el número; undefined mientras no responda. */
  load: () => Promise<number>;
}

export const STAT_CARDS: StatCard[] = [
  {
    key: 'seedbeds',
    label: 'Semilleros',
    hint: 'Registrados en la plataforma',
    icon: FlaskConical,
    to: ROUTES.adminSeedbeds,
    permission: PERMISSIONS.SEEDBEDS_READ,
    load: () => listSeedbeds({ limit: 1 }).then((r) => r.total),
  },
  {
    key: 'applications',
    label: 'Postulaciones pendientes',
    hint: 'Esperando revisión',
    icon: Inbox,
    to: ROUTES.adminApplications,
    // Acceso global o tutor viendo el total de su propio semillero
    anyPermission: [PERMISSIONS.SEEDBEDS_MANAGE_APPLICATIONS, PERMISSIONS.SEEDBEDS_MANAGE_OWN],
    load: () => listApplications({ limit: 1, status: 'pendiente' }).then((r) => r.total),
  },
  {
    key: 'users',
    label: 'Usuarios',
    hint: 'Cuentas registradas',
    icon: Users,
    to: ROUTES.adminUsers,
    permission: PERMISSIONS.USERS_READ,
    load: () => listUsers({ limit: 1 }).then((r) => r.total),
  },
  {
    key: 'roles',
    label: 'Roles',
    hint: 'Perfiles de permisos',
    icon: ShieldCheck,
    to: ROUTES.adminRoles,
    permission: PERMISSIONS.ROLES_READ,
    load: () => listRoles({ limit: 1 }).then((r) => r.total),
  },
];
