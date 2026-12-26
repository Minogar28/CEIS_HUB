/**
 * Catálogo canónico de permisos — copia de FRONTEND/src/helpers/permissions.ts.
 * Si se añade una clave aquí, añadirla también allí (y viceversa).
 */
const PERMISSIONS = Object.freeze({
  SEEDBEDS_READ: 'seedbeds.read',
  SEEDBEDS_CREATE: 'seedbeds.create',
  SEEDBEDS_UPDATE: 'seedbeds.update',
  SEEDBEDS_DELETE: 'seedbeds.delete',
  SEEDBEDS_MANAGE_APPLICATIONS: 'seedbeds.manage_applications',
  SEEDBEDS_MANAGE_OWN: 'seedbeds.manage_own',

  USERS_READ: 'users.read',
  USERS_CREATE: 'users.create',
  USERS_UPDATE: 'users.update',
  USERS_DELETE: 'users.delete',
  USERS_ASSIGN_ROLES: 'users.assign_roles',

  ROLES_READ: 'roles.read',
  ROLES_CREATE: 'roles.create',
  ROLES_UPDATE: 'roles.update',
  ROLES_DELETE: 'roles.delete',

  DOCUMENTS_READ: 'documents.read',
  DOCUMENTS_UPLOAD: 'documents.upload',
  DOCUMENTS_UPDATE: 'documents.update',
  DOCUMENTS_DELETE: 'documents.delete',

  NEWS_READ: 'news.read',
  NEWS_CREATE: 'news.create',
  NEWS_UPDATE: 'news.update',
  NEWS_DELETE: 'news.delete',

  EVENTS_READ: 'events.read',
  EVENTS_CREATE: 'events.create',
  EVENTS_UPDATE: 'events.update',
  EVENTS_DELETE: 'events.delete',

  CONTACT_READ: 'contact.read',
  CONTACT_UPDATE: 'contact.update',

  SETTINGS_READ: 'settings.read',
  SETTINGS_UPDATE: 'settings.update',

  CEIS_MEMBERS_READ: 'ceis_members.read',
  CEIS_MEMBERS_CREATE: 'ceis_members.create',
  CEIS_MEMBERS_UPDATE: 'ceis_members.update',
  CEIS_MEMBERS_DELETE: 'ceis_members.delete',

  CURRICULA_CREATE: 'curricula.create',
  CURRICULA_UPDATE: 'curricula.update',
  CURRICULA_DELETE: 'curricula.delete',
  STUDY_GUIDES_UPDATE: 'study_guides.update',
  GRADE_SIMULATOR_USE: 'grade_simulator.use',

  FORMS_READ: 'forms.read',
  FORMS_CREATE: 'forms.create',
  FORMS_UPDATE: 'forms.update',
  FORMS_DELETE: 'forms.delete',
  FORMS_PUBLISH: 'forms.publish',

  ANALYTICS_READ: 'analytics.read',
  AUDIT_READ: 'audit.read',
});

/** Etiquetas para sembrar seguridad.permisos (nombre + módulo). */
const PERMISSION_CATALOG = [
  { module: 'seedbeds', label: 'Semilleros', keys: {
    'seedbeds.read': 'Ver semilleros', 'seedbeds.create': 'Crear semilleros', 'seedbeds.update': 'Editar semilleros',
    'seedbeds.delete': 'Eliminar semilleros', 'seedbeds.manage_applications': 'Gestionar postulaciones',
    'seedbeds.manage_own': 'Gestionar el semillero propio' } },
  { module: 'users', label: 'Usuarios', keys: {
    'users.read': 'Ver usuarios', 'users.create': 'Crear usuarios', 'users.update': 'Editar usuarios',
    'users.delete': 'Eliminar usuarios', 'users.assign_roles': 'Asignar roles' } },
  { module: 'roles', label: 'Roles', keys: {
    'roles.read': 'Ver roles', 'roles.create': 'Crear roles', 'roles.update': 'Editar roles', 'roles.delete': 'Eliminar roles' } },
  { module: 'documents', label: 'Documentos', keys: {
    'documents.read': 'Ver documentos', 'documents.upload': 'Subir documentos', 'documents.update': 'Editar documentos',
    'documents.delete': 'Eliminar documentos' } },
  { module: 'news', label: 'Noticias', keys: {
    'news.read': 'Ver noticias', 'news.create': 'Crear noticias', 'news.update': 'Editar noticias', 'news.delete': 'Eliminar noticias' } },
  { module: 'events', label: 'Eventos', keys: {
    'events.read': 'Ver eventos', 'events.create': 'Crear eventos', 'events.update': 'Editar eventos', 'events.delete': 'Eliminar eventos' } },
  { module: 'contact', label: 'Contacto', keys: {
    'contact.read': 'Ver mensajes de contacto', 'contact.update': 'Gestionar mensajes de contacto' } },
  { module: 'settings', label: 'Configuración', keys: {
    'settings.read': 'Ver configuración', 'settings.update': 'Editar configuración' } },
  { module: 'ceis_members', label: 'Junta Directiva', keys: {
    'ceis_members.read': 'Ver junta directiva', 'ceis_members.create': 'Crear integrantes',
    'ceis_members.update': 'Editar integrantes', 'ceis_members.delete': 'Eliminar integrantes' } },
  { module: 'curricula', label: 'Pensum', keys: {
    'curricula.create': 'Crear pensum', 'curricula.update': 'Editar pensum e importar asignaturas',
    'curricula.delete': 'Eliminar pensum' } },
  { module: 'study_guides', label: 'Guía de estudio', keys: {
    'study_guides.update': 'Editar la guía de estudio: tips por semestre y recursos por asignatura' } },
  { module: 'grade_simulator', label: 'Simulador de notas', keys: {
    'grade_simulator.use': 'Usar el simulador de notas por cortes' } },
  { module: 'forms', label: 'Formularios', keys: {
    'forms.read': 'Ver formularios y respuestas', 'forms.create': 'Crear formularios', 'forms.update': 'Editar formularios',
    'forms.delete': 'Eliminar formularios', 'forms.publish': 'Publicar y cerrar formularios en Google Forms' } },
  { module: 'analytics', label: 'Analítica', keys: { 'analytics.read': 'Ver visitas del sitio' } },
  { module: 'audit', label: 'Auditoría', keys: { 'audit.read': 'Consultar el registro de auditoría' } },
];

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

module.exports = { PERMISSIONS, PERMISSION_CATALOG, ALL_PERMISSIONS };
