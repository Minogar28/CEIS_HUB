export const ROUTES = {
  // Públicas
  home: '/',
  news: '/noticias',
  newsDetail: '/noticias/:id',
  events: '/eventos',
  eventDetail: '/eventos/:id',
  calendar: '/calendario',
  curriculum: '/pensum',
  studyGuide: '/guia-estudio',
  gradeSimulator: '/simulador-notas',
  seedbeds: '/semilleros',
  seedbedDetail: '/semilleros/:slug',
  aboutCeis: '/ceis',
  contact: '/contacto',
  games: '/juegos',
  catGame: '/juegos/atrapa-al-gato',
  profile: '/perfil',

  // Autenticación
  login: '/login',
  register: '/registro',
  forgotPassword: '/recuperar-clave',
  resetPassword: '/restablecer-clave',
  verifyEmail: '/verificar-correo',

  // Panel administrativo
  adminDashboard: '/admin',
  adminSeedbeds: '/admin/semilleros',
  adminSeedbedNew: '/admin/semilleros/nuevo',
  adminSeedbedEdit: '/admin/semilleros/:id/editar',
  adminApplications: '/admin/semilleros/postulaciones',
  adminDocuments: '/admin/documentos',
  adminUsers: '/admin/seguridad/usuarios',
  adminRoles: '/admin/seguridad/roles',
  adminCeisBoard: '/admin/ceis/junta-directiva',
  adminCeisPeriod: '/admin/ceis/junta-directiva/:id',
  adminNews: '/admin/noticias',
  adminEvents: '/admin/eventos',
  adminContact: '/admin/contacto',
  adminForms: '/admin/formularios',
  adminCalendar: '/admin/calendario',
  adminCurricula: '/admin/pensum',
  adminCurriculumEdit: '/admin/pensum/:id',
  adminStudyGuide: '/admin/guia-estudio',
  adminAnalytics: '/admin/analitica',
  adminAudit: '/admin/auditoria',
  adminSettings: '/admin/configuracion',
  adminCatalogs: '/admin/catalogos',

  // Errores
  forbidden: '/403',
  farewell: '/hasta-pronto',
} as const;

/** Reemplaza los parámetros de una ruta: buildPath(ROUTES.seedbedDetail, { slug: 'sidca' }) */
export function buildPath(pattern: string, params: Record<string, string | number>): string {
  return Object.entries(params).reduce<string>(
    (path, [key, value]) => path.replace(`:${key}`, String(value)),
    pattern
  );
}
