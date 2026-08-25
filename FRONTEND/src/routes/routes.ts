export const ROUTES = {
  // Públicas
  home: '/',
  news: '/noticias',
  newsDetail: '/noticias/:id',
  events: '/eventos',
  eventDetail: '/eventos/:id',
  curriculum: '/pensum',
  aboutCeis: '/ceis',
  contact: '/contacto',

  // Autenticación
  login: '/login',
  register: '/registro',
  forgotPassword: '/recuperar-clave',
  resetPassword: '/restablecer-clave',

  // Estudiante
  studentDashboard: '/estudiante',
  studentRequests: '/estudiante/solicitudes',
  studentNewRequest: '/estudiante/solicitudes/nueva',
  studentEvents: '/estudiante/eventos',

  // Admin CEIS
  adminDashboard: '/admin',
  adminNews: '/admin/noticias',
  adminEvents: '/admin/eventos',
  adminRequests: '/admin/solicitudes',
} as const;
