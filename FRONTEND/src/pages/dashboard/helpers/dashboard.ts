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

export interface StatCard {
  /** Clave en la respuesta de GET /api/dashboard/stats. */
  key: keyof DashboardStats;
  label: string;
  hint: string;
  icon: LucideIcon;
  to: string;
}

/**
 * Orden de las tarjetas. Qué tarjetas se ven lo decide el backend: solo devuelve
 * los contadores que el usuario puede consultar según sus permisos.
 */
export const STAT_CARDS: StatCard[] = [
  { key: 'seedbeds', label: 'Semilleros', hint: 'Registrados en la plataforma', icon: FlaskConical, to: ROUTES.adminSeedbeds },
  { key: 'applications', label: 'Postulaciones pendientes', hint: 'Esperando revisión', icon: Inbox, to: ROUTES.adminApplications },
  { key: 'contactMessages', label: 'Mensajes nuevos', hint: 'Formulario de contacto', icon: Mail, to: ROUTES.adminContact },
  { key: 'events', label: 'Eventos abiertos', hint: 'Con inscripciones activas', icon: CalendarDays, to: ROUTES.adminEvents },
  { key: 'news', label: 'Noticias', hint: 'Publicadas en el portal', icon: Newspaper, to: ROUTES.adminNews },
  { key: 'documents', label: 'Documentos', hint: 'Archivos en la gestión documental', icon: FileText, to: ROUTES.adminDocuments },
  { key: 'users', label: 'Usuarios', hint: 'Cuentas registradas', icon: Users, to: ROUTES.adminUsers },
  { key: 'roles', label: 'Roles', hint: 'Perfiles de permisos', icon: ShieldCheck, to: ROUTES.adminRoles },
  { key: 'boardMembers', label: 'Junta Directiva', hint: 'Integrantes publicados', icon: UserRound, to: ROUTES.adminCeisBoard },
  { key: 'representatives', label: 'Representantes', hint: 'Por semestre, en el periodo vigente', icon: UsersRound, to: ROUTES.adminCeisBoard },
  { key: 'boardPeriods', label: 'Periodos de la junta', hint: 'Actual y anteriores', icon: CalendarRange, to: ROUTES.adminCeisBoard },
  { key: 'curricula', label: 'Pensum', hint: 'Versiones registradas', icon: GraduationCap, to: ROUTES.adminCurricula },
];
