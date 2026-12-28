import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  CalendarDays,
  CalendarRange,
  ChartLine,
  ClipboardList,
  FileText,
  FlaskConical,
  GraduationCap,
  NotebookPen,
  History,
  Inbox,
  Landmark,
  LayoutDashboard,
  Mail,
  Newspaper,
  Settings,
  ShieldCheck,
  Tags,
  Users,
} from 'lucide-react';
import { PERMISSIONS } from '@/helpers/permissions';
import { ROUTES } from './routes';

/**
 * Tabla declarativa de rutas — FUENTE ÚNICA DE VERDAD de la navegación.
 *
 * De aquí se alimentan dos consumidores:
 *   - Router.tsx: monta cada ruta dentro del layout/guard que le corresponde.
 *   - layouts/hooks/useAppMenu.ts: deriva las secciones del menú lateral a
 *     partir de `menu` (solo las rutas con metadata aparecen en el sidebar).
 *
 * Cada página se carga con React.lazy: el bundle se divide por módulo y un
 * feature nuevo solo añade una fila a la tabla correspondiente.
 */

type LazyPage = LazyExoticComponent<ComponentType>;

export interface RouteDef {
  path: string;
  page: LazyPage;
  /** Si exige sesión (ProtectedRoute). El resto de públicas queda abierto. */
  requiresAuth?: boolean;
  /** Solo con requiresAuth: permiso que además exige la página pública (si falta, /403). */
  permission?: string;
}

export interface MenuItemMeta {
  /** Sección del sidebar donde aparece (el orden del array define el orden). */
  section: string;
  label: string;
  icon: LucideIcon;
  /** NavLink end: exacto (p. ej. /admin no debe marcarse en todas las subrutas). */
  end?: boolean;
}

export interface GuardedRouteDef extends RouteDef {
  /** Alternativa: basta con tener alguno de estos permisos. */
  anyPermission?: string[];
  /** Si existe, la ruta aparece en el menú lateral del panel. */
  menu?: MenuItemMeta;
}

// ─── Vistas públicas ────────────────────────────────────────────────────────

const Home = lazy(() => import('@/pages/home'));
const News = lazy(() => import('@/pages/news'));
const Events = lazy(() => import('@/pages/events'));
const Calendar = lazy(() => import('@/pages/calendar'));
const Curriculum = lazy(() => import('@/pages/curriculum'));
const StudyGuide = lazy(() => import('@/pages/studyguide'));
const GradeSimulator = lazy(() => import('@/pages/gradesimulator'));
const Seedbeds = lazy(() => import('@/pages/seedbeds'));
const SeedbedDetail = lazy(() => import('@/pages/seedbeds/Detail'));
const AboutCeis = lazy(() => import('@/pages/about'));
const Games = lazy(() => import('@/pages/juegos'));
const CatGame = lazy(() => import('@/pages/juegos/atrapa-al-gato'));
const Profile = lazy(() => import('@/pages/profile'));

export const PUBLIC_ROUTES: RouteDef[] = [
  // El inicio es público: cualquiera ve la portada; tras el login se vuelve aquí.
  { path: ROUTES.home, page: Home },
  // Parámetro opcional: el detalle se abre sobre el listado sin desmontarlo
  { path: `${ROUTES.newsDetail}?`, page: News },
  { path: `${ROUTES.eventDetail}?`, page: Events },
  { path: ROUTES.calendar, page: Calendar },
  { path: ROUTES.curriculum, page: Curriculum },
  { path: ROUTES.studyGuide, page: StudyGuide },
  // Módulo propio: se activa o desactiva por rol con grade_simulator.use
  { path: ROUTES.gradeSimulator, page: GradeSimulator, requiresAuth: true, permission: PERMISSIONS.GRADE_SIMULATOR_USE },
  { path: ROUTES.seedbeds, page: Seedbeds },
  { path: ROUTES.seedbedDetail, page: SeedbedDetail },
  { path: ROUTES.aboutCeis, page: AboutCeis },
  { path: ROUTES.contact, page: AboutCeis },
  { path: ROUTES.games, page: Games },
  { path: ROUTES.catGame, page: CatGame },
  { path: ROUTES.profile, page: Profile, requiresAuth: true },
];

// ─── Autenticación ──────────────────────────────────────────────────────────

const Login = lazy(() => import('@/pages/auth/Login'));
const Register = lazy(() => import('@/pages/auth/Register'));
const ForgotPassword = lazy(() => import('@/pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/auth/ResetPassword'));
const VerifyEmail = lazy(() => import('@/pages/auth/VerifyEmail'));

export const AUTH_ROUTES: RouteDef[] = [
  { path: ROUTES.login, page: Login },
  { path: ROUTES.register, page: Register },
  { path: ROUTES.forgotPassword, page: ForgotPassword },
  { path: ROUTES.resetPassword, page: ResetPassword },
  { path: ROUTES.verifyEmail, page: VerifyEmail },
];

// ─── Panel administrativo ───────────────────────────────────────────────────

const AdminDashboard = lazy(() => import('@/pages/dashboard'));
const SeedbedsList = lazy(() => import('@/pages/seedbeds/admin/SeedbedsList'));
const SeedbedForm = lazy(() => import('@/pages/seedbeds/admin/SeedbedForm'));
const Applications = lazy(() => import('@/pages/seedbeds/admin/Applications'));
const DocumentManager = lazy(() => import('@/pages/documents'));
const UsersPage = lazy(() => import('@/pages/users'));
const RolesPage = lazy(() => import('@/pages/roles'));
const CeisBoard = lazy(() => import('@/pages/about/admin'));
const CeisPeriod = lazy(() => import('@/pages/about/admin/Period'));
const NewsAdmin = lazy(() => import('@/pages/news/admin/NewsAdmin'));
const EventsAdmin = lazy(() => import('@/pages/events/admin/EventsAdmin'));
const ContactInbox = lazy(() => import('@/pages/contact'));
const CurriculaAdmin = lazy(() => import('@/pages/curriculum/admin'));
const CurriculumEditor = lazy(() => import('@/pages/curriculum/admin/Editor'));
const StudyGuideAdmin = lazy(() => import('@/pages/studyguide/admin'));
const CalendarAdmin = lazy(() => import('@/pages/calendar/Admin'));
const AnalyticsPage = lazy(() => import('@/pages/analytics'));
const AuditPage = lazy(() => import('@/pages/audit'));
const SettingsPage = lazy(() => import('@/pages/settings'));
const CatalogsPage = lazy(() => import('@/pages/catalogs'));
const FormsPage = lazy(() => import('@/pages/forms'));

export const ADMIN_ROUTES: GuardedRouteDef[] = [
  {
    path: ROUTES.adminDashboard,
    page: AdminDashboard,
    menu: { section: 'General', label: 'Inicio', icon: LayoutDashboard, end: true },
  },

  // Investigación
  {
    path: ROUTES.adminSeedbeds,
    page: SeedbedsList,
    permission: PERMISSIONS.SEEDBEDS_READ,
    menu: { section: 'Investigación', label: 'Semilleros', icon: FlaskConical, end: true },
  },
  {
    path: ROUTES.adminSeedbedNew,
    page: SeedbedForm,
    permission: PERMISSIONS.SEEDBEDS_CREATE,
  },
  {
    path: ROUTES.adminSeedbedEdit,
    page: SeedbedForm,
    /*
      Capa gruesa: deja pasar a cualquiera con acceso global (SEEDBEDS_UPDATE)
      O a un tutor con seedbeds.manage_own — este último solo administra el
      suyo, pero eso no se puede resolver aquí sin cargar antes el registro
      (no se sabe el :id todavía). El chequeo fino ("¿es dueño de ESTE
      semillero?") vive en useSeedbedForm una vez cargado el dato.
    */
    anyPermission: [PERMISSIONS.SEEDBEDS_UPDATE, PERMISSIONS.SEEDBEDS_MANAGE_OWN],
  },
  {
    path: ROUTES.adminApplications,
    page: Applications,
    // Acceso global o tutor viendo solo las de su propio semillero
    anyPermission: [PERMISSIONS.SEEDBEDS_MANAGE_APPLICATIONS, PERMISSIONS.SEEDBEDS_MANAGE_OWN],
    menu: { section: 'Investigación', label: 'Postulaciones', icon: Inbox },
  },

  // Documentos
  {
    path: ROUTES.adminDocuments,
    page: DocumentManager,
    permission: PERMISSIONS.DOCUMENTS_READ,
    menu: { section: 'Documentos', label: 'Gestión documental', icon: FileText },
  },

  // Contenido
  {
    path: ROUTES.adminNews,
    page: NewsAdmin,
    permission: PERMISSIONS.NEWS_READ,
    menu: { section: 'Contenido', label: 'Noticias', icon: Newspaper },
  },
  {
    path: ROUTES.adminEvents,
    page: EventsAdmin,
    permission: PERMISSIONS.EVENTS_READ,
    menu: { section: 'Contenido', label: 'Eventos', icon: CalendarDays },
  },
  {
    path: ROUTES.adminCalendar,
    page: CalendarAdmin,
    anyPermission: [PERMISSIONS.NEWS_READ, PERMISSIONS.EVENTS_READ],
    menu: { section: 'Contenido', label: 'Calendario', icon: CalendarRange },
  },
  {
    path: ROUTES.adminContact,
    page: ContactInbox,
    permission: PERMISSIONS.CONTACT_READ,
    menu: { section: 'Contenido', label: 'Mensajes de contacto', icon: Mail },
  },
  {
    path: ROUTES.adminForms,
    page: FormsPage,
    permission: PERMISSIONS.FORMS_READ,
    menu: { section: 'Contenido', label: 'Formularios', icon: ClipboardList },
  },

  // Institucional
  {
    path: ROUTES.adminCeisBoard,
    page: CeisBoard,
    permission: PERMISSIONS.CEIS_MEMBERS_READ,
    menu: { section: 'Institucional', label: 'Junta Directiva', icon: Landmark },
  },
  { path: ROUTES.adminCeisPeriod, page: CeisPeriod, permission: PERMISSIONS.CEIS_MEMBERS_READ },
  {
    path: ROUTES.adminCurricula,
    page: CurriculaAdmin,
    anyPermission: [PERMISSIONS.CURRICULA_CREATE, PERMISSIONS.CURRICULA_UPDATE, PERMISSIONS.CURRICULA_DELETE],
    menu: { section: 'Institucional', label: 'Pensum', icon: GraduationCap },
  },
  {
    path: ROUTES.adminCurriculumEdit,
    page: CurriculumEditor,
    anyPermission: [PERMISSIONS.CURRICULA_CREATE, PERMISSIONS.CURRICULA_UPDATE, PERMISSIONS.CURRICULA_DELETE],
  },
  {
    path: ROUTES.adminStudyGuide,
    page: StudyGuideAdmin,
    permission: PERMISSIONS.STUDY_GUIDES_UPDATE,
    menu: { section: 'Institucional', label: 'Guía de estudio', icon: NotebookPen },
  },

  // Seguridad
  {
    path: ROUTES.adminUsers,
    page: UsersPage,
    permission: PERMISSIONS.USERS_READ,
    menu: { section: 'Seguridad', label: 'Usuarios', icon: Users },
  },
  {
    path: ROUTES.adminRoles,
    page: RolesPage,
    permission: PERMISSIONS.ROLES_READ,
    menu: { section: 'Seguridad', label: 'Roles y permisos', icon: ShieldCheck },
  },

  // Sistema
  {
    path: ROUTES.adminAnalytics,
    page: AnalyticsPage,
    permission: PERMISSIONS.ANALYTICS_READ,
    menu: { section: 'Sistema', label: 'Analítica', icon: ChartLine },
  },
  {
    path: ROUTES.adminAudit,
    page: AuditPage,
    permission: PERMISSIONS.AUDIT_READ,
    menu: { section: 'Sistema', label: 'Auditoría', icon: History },
  },
  {
    path: ROUTES.adminSettings,
    page: SettingsPage,
    permission: PERMISSIONS.SETTINGS_READ,
    menu: { section: 'Sistema', label: 'Configuración', icon: Settings },
  },
  {
    path: ROUTES.adminCatalogs,
    page: CatalogsPage,
    permission: PERMISSIONS.SETTINGS_READ,
    menu: { section: 'Sistema', label: 'Catálogos', icon: Tags },
  },
];
