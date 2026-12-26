import type { LucideIcon } from 'lucide-react';
import {
  CalendarDays,
  CalendarRange,
  FileText,
  FlaskConical,
  GraduationCap,
  Inbox,
  Mail,
  Newspaper,
  ShieldCheck,
  UserRound,
  UsersRound,
  Users,
} from 'lucide-react';
import type { DashboardStats } from '@/types/dashboard.types';
import { ROUTES } from '@/routes/routes';

export interface StatItem {
  /** Clave en la respuesta de GET /api/dashboard/stats. */
  key: keyof DashboardStats;
  label: string;
  hint: string;
  icon: LucideIcon;
  to: string;
}

/** Contadores que piden hacer algo cuando no están en cero. */
export interface PendingItem extends StatItem {
  /** Verbo del botón: «Revisar postulaciones». */
  action: string;
  /** Frase cuando no queda nada. */
  done: string;
}

const PENDING: PendingItem[] = [
  { key: 'applications', label: 'Postulaciones pendientes', hint: 'Estudiantes esperando respuesta', icon: Inbox, to: ROUTES.adminApplications, action: 'Revisar postulaciones', done: 'sin postulaciones pendientes' },
  { key: 'contactMessages', label: 'Mensajes nuevos', hint: 'Enviados desde el formulario de contacto', icon: Mail, to: ROUTES.adminContact, action: 'Leer mensajes', done: 'sin mensajes nuevos' },
];

/**
 * El resto de contadores, agrupado como el menú lateral. Qué se ve lo decide el backend: solo
 * devuelve los que el usuario puede consultar según sus permisos.
 */
const GROUPS: { section: string; items: StatItem[] }[] = [
  {
    section: 'Investigación',
    items: [{ key: 'seedbeds', label: 'Semilleros', hint: 'Registrados en la plataforma', icon: FlaskConical, to: ROUTES.adminSeedbeds }],
  },
  {
    section: 'Documentos',
    items: [{ key: 'documents', label: 'Documentos', hint: 'Archivos en la gestión documental', icon: FileText, to: ROUTES.adminDocuments }],
  },
  {
    section: 'Contenido',
    items: [
      { key: 'news', label: 'Noticias', hint: 'Publicadas en el portal', icon: Newspaper, to: ROUTES.adminNews },
      { key: 'events', label: 'Eventos abiertos', hint: 'Con inscripciones activas', icon: CalendarDays, to: ROUTES.adminEvents },
    ],
  },
  {
    section: 'Institucional',
    items: [
      { key: 'boardMembers', label: 'Junta Directiva', hint: 'Integrantes publicados', icon: UserRound, to: ROUTES.adminCeisBoard },
      { key: 'representatives', label: 'Representantes', hint: 'Por semestre, en el periodo vigente', icon: UsersRound, to: ROUTES.adminCeisBoard },
      { key: 'boardPeriods', label: 'Periodos de la junta', hint: 'Actual y anteriores', icon: CalendarRange, to: ROUTES.adminCeisBoard },
      { key: 'curricula', label: 'Pensum', hint: 'Versiones registradas', icon: GraduationCap, to: ROUTES.adminCurricula },
    ],
  },
  {
    section: 'Seguridad',
    items: [
      { key: 'users', label: 'Usuarios', hint: 'Cuentas registradas', icon: Users, to: ROUTES.adminUsers },
      { key: 'roles', label: 'Roles', hint: 'Perfiles de permisos', icon: ShieldCheck, to: ROUTES.adminRoles },
    ],
  },
];

export function summarizeDashboard(stats: DashboardStats) {
  const counted = <T extends StatItem>(items: T[]) =>
    items.flatMap((item) => {
      const count = stats[item.key];
      return count === undefined ? [] : [{ ...item, count }];
    });

  const waiting = counted(PENDING);
  const groups = GROUPS.map(({ section, items }) => ({ section, items: counted(items) })).filter((group) => group.items.length > 0);

  return {
    pending: waiting.filter((item) => item.count > 0),
    upToDate: waiting.filter((item) => item.count === 0),
    groups,
    isEmpty: waiting.length === 0 && groups.length === 0,
  };
}
