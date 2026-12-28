import { BookOpen, Calculator, Calendar, CalendarRange, Compass, FlaskConical, Gamepad2, Home, Info, LogIn, Mail, Newspaper, UserPlus, type LucideIcon } from 'lucide-react';
import { PERMISSIONS } from '@/helpers/permissions';
import { ROUTES } from './routes';

export type PublicNavGroupId = 'actualidad' | 'academico' | 'ceis';

export interface PublicPage {
  id: string;
  /** Nombre corto: el del menú y el del buscador. */
  label: string;
  /** Una línea de qué hay ahí (menú desplegado y buscador). */
  hint: string;
  path: string;
  icon: LucideIcon;
  /** Grupo del menú; sin grupo, la página solo sale en el buscador (Ctrl+K). */
  group?: PublicNavGroupId;
  /** Palabras extra para que el buscador la encuentre. */
  keywords?: string;
  /** Página atada a un permiso: se oculta a las cuentas que no lo tienen (sin sesión sí se ve y lleva al login). */
  permission?: string;
}

/**
 * Páginas públicas: la única lista de nombres, descripciones e íconos. La barra superior y el
 * buscador leen de aquí, así un cambio de nombre se hace en un solo lugar.
 */
export const PUBLIC_PAGES: PublicPage[] = [
  { id: 'home', label: 'Inicio', hint: 'Página principal de CEIS HUB', path: ROUTES.home, icon: Home },
  { id: 'news', label: 'Noticias', hint: 'Comunicados y convocatorias', path: ROUTES.news, icon: Newspaper, group: 'actualidad', keywords: 'boletín adiciones cancelaciones' },
  { id: 'events', label: 'Eventos', hint: 'Talleres, congresos e inscripciones', path: ROUTES.events, icon: Calendar, group: 'actualidad', keywords: 'semana de sistemas hackathon actividades' },
  { id: 'calendar', label: 'Calendario', hint: 'Todo por mes o semana', path: ROUTES.calendar, icon: CalendarRange, group: 'actualidad' },
  { id: 'curriculum', label: 'Pensum', hint: 'Malla, prerrequisitos y tu avance', path: ROUTES.curriculum, icon: BookOpen, group: 'academico', keywords: 'malla curricular créditos simulador' },
  { id: 'studyguide', label: 'Guía de estudio', hint: 'Recursos y tips por semestre', path: ROUTES.studyGuide, icon: Compass, group: 'academico', keywords: 'videos tips cursos recursos' },
  { id: 'grade-simulator', label: 'Simulador de notas', hint: 'Cortes, nota necesaria y promedio', path: ROUTES.gradeSimulator, icon: Calculator, group: 'academico', keywords: 'notas cortes promedio definitiva calculadora', permission: PERMISSIONS.GRADE_SIMULATOR_USE },
  { id: 'seedbeds', label: 'Semilleros', hint: 'Grupos de investigación', path: ROUTES.seedbeds, icon: FlaskConical, group: 'academico', keywords: 'investigación líneas' },
  { id: 'about', label: 'Sobre el CEIS', hint: 'Junta Directiva y representantes', path: ROUTES.aboutCeis, icon: Info, group: 'ceis', keywords: 'comités estatutos documentos' },
  { id: 'contact', label: 'Contacto', hint: 'Escríbele al consejo', path: ROUTES.contact, icon: Mail, group: 'ceis', keywords: 'pqrs solicitud correo' },
  { id: 'games', label: 'Juegos', hint: 'Una pausa entre clases', path: ROUTES.games, icon: Gamepad2, group: 'ceis', keywords: 'juego minijuego atrapa gato canasta' },
  { id: 'register', label: 'Registro de estudiante', hint: 'Crea tu cuenta institucional', path: ROUTES.register, icon: UserPlus },
  { id: 'login', label: 'Iniciar sesión', hint: 'Entra con tu correo institucional', path: ROUTES.login, icon: LogIn },
];

const GROUPS: { id: PublicNavGroupId; name: string }[] = [
  { id: 'actualidad', name: 'Actualidad' },
  { id: 'academico', name: 'Académico' },
  { id: 'ceis', name: 'El CEIS' },
];

export interface NavGroup {
  id: PublicNavGroupId;
  name: string;
  links: { name: string; hint: string; path: string }[];
}

/** ¿La cuenta ve esta página? Sin sesión se muestran todas: las protegidas llevan al login. */
export const canSeePage = (page: PublicPage, isAuthenticated: boolean, hasPermission: (key: string) => boolean) =>
  !page.permission || !isAuthenticated || hasPermission(page.permission);

/** Cada grupo es una píldora de la barra y una tarjeta del menú desplegado. */
export const buildNavGroups = (isVisible: (page: PublicPage) => boolean = () => true): NavGroup[] =>
  GROUPS.map((g) => ({
    ...g,
    links: PUBLIC_PAGES.filter((p) => p.group === g.id && isVisible(p)).map((p) => ({ name: p.label, hint: p.hint, path: p.path })),
  }));
