/**
 * Catálogo canónico de permisos de CEIS HUB.
 *
 * CONTRATO CON EL BACKEND: este archivo es la fuente única de verdad de las claves
 * de permiso. El backend debe sembrar la tabla `permissions` con exactamente estas
 * claves (ver docs/API_CONTRACT.md) y validarlas en cada endpoint.
 *
 * IMPORTANTE: los permisos en el cliente solo ocultan UI. NO son un control de
 * seguridad — cualquiera puede editar el estado del navegador. La autorización real
 * es responsabilidad del servidor en todas y cada una de las rutas.
 *
 * Formato de la clave: "<modulo>.<accion>", en minúsculas y sin acentos.
 */

export const PERMISSIONS = {
  // Semilleros de investigación
  SEEDBEDS_READ: 'seedbeds.read',
  SEEDBEDS_CREATE: 'seedbeds.create',
  SEEDBEDS_UPDATE: 'seedbeds.update',
  SEEDBEDS_DELETE: 'seedbeds.delete',
  SEEDBEDS_MANAGE_APPLICATIONS: 'seedbeds.manage_applications',
  /**
   * Permiso "paraguas" para un tutor: edita datos, integrantes, proyectos y
   * postulaciones — pero SOLO del semillero donde figura como tutor (ver
   * src/lib/seedbedPolicy.ts). No confundir con seedbeds.update, que es global.
   */
  SEEDBEDS_MANAGE_OWN: 'seedbeds.manage_own',

  // Seguridad → Usuarios
  USERS_READ: 'users.read',
  USERS_CREATE: 'users.create',
  USERS_UPDATE: 'users.update',
  USERS_DELETE: 'users.delete',
  USERS_ASSIGN_ROLES: 'users.assign_roles',

  // Seguridad → Roles y permisos
  ROLES_READ: 'roles.read',
  ROLES_CREATE: 'roles.create',
  ROLES_UPDATE: 'roles.update',
  ROLES_DELETE: 'roles.delete',

  // Gestión documental (Google Drive vía backend)
  DOCUMENTS_READ: 'documents.read',
  DOCUMENTS_UPLOAD: 'documents.upload',
  DOCUMENTS_UPDATE: 'documents.update',
  DOCUMENTS_DELETE: 'documents.delete',

  // Noticias
  NEWS_READ: 'news.read',
  NEWS_CREATE: 'news.create',
  NEWS_UPDATE: 'news.update',
  NEWS_DELETE: 'news.delete',

  // Eventos
  EVENTS_READ: 'events.read',
  EVENTS_CREATE: 'events.create',
  EVENTS_UPDATE: 'events.update',
  EVENTS_DELETE: 'events.delete',

  // Bandeja de mensajes del formulario de contacto
  CONTACT_READ: 'contact.read',
  CONTACT_UPDATE: 'contact.update',

  // Configuración general de la plataforma
  SETTINGS_READ: 'settings.read',
  SETTINGS_UPDATE: 'settings.update',

  // Junta Directiva del CEIS (página pública "Sobre el CEIS")
  CEIS_MEMBERS_READ: 'ceis_members.read',
  CEIS_MEMBERS_CREATE: 'ceis_members.create',
  CEIS_MEMBERS_UPDATE: 'ceis_members.update',
  CEIS_MEMBERS_DELETE: 'ceis_members.delete',

  CURRICULA_CREATE: 'curricula.create',
  CURRICULA_UPDATE: 'curricula.update',
  CURRICULA_DELETE: 'curricula.delete',

  // Guía de estudio: tips por semestre y recursos por asignatura
  STUDY_GUIDES_UPDATE: 'study_guides.update',

  // Simulador de notas (página pública, solo con sesión)
  GRADE_SIMULATOR_USE: 'grade_simulator.use',

  // Formularios publicados en Google Forms
  FORMS_READ: 'forms.read',
  FORMS_CREATE: 'forms.create',
  FORMS_UPDATE: 'forms.update',
  FORMS_DELETE: 'forms.delete',
  FORMS_PUBLISH: 'forms.publish',

  // Visitas del sitio y registro de acciones del panel
  ANALYTICS_READ: 'analytics.read',
  AUDIT_READ: 'audit.read',
} as const;

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export interface PermissionDefinition {
  key: PermissionKey;
  label: string;
  description: string;
}

export interface PermissionModule {
  /** Prefijo de las claves del grupo. */
  module: string;
  label: string;
  description: string;
  permissions: PermissionDefinition[];
}

/**
 * Estructura usada por la matriz de permisos en la pantalla de Roles.
 * Mantener sincronizado con PERMISSIONS.
 */
export const PERMISSION_CATALOG: PermissionModule[] = [
  {
    module: 'seedbeds',
    label: 'Semilleros',
    description: 'Semilleros de investigación y sus postulaciones',
    permissions: [
      { key: PERMISSIONS.SEEDBEDS_READ, label: 'Ver', description: 'Consultar el listado y el detalle de semilleros' },
      { key: PERMISSIONS.SEEDBEDS_CREATE, label: 'Crear', description: 'Registrar nuevos semilleros' },
      { key: PERMISSIONS.SEEDBEDS_UPDATE, label: 'Editar', description: 'Modificar semilleros existentes' },
      { key: PERMISSIONS.SEEDBEDS_DELETE, label: 'Eliminar', description: 'Dar de baja semilleros' },
      { key: PERMISSIONS.SEEDBEDS_MANAGE_APPLICATIONS, label: 'Postulaciones', description: 'Aprobar o rechazar postulaciones de estudiantes' },
      { key: PERMISSIONS.SEEDBEDS_MANAGE_OWN, label: 'Gestionar el propio', description: 'Editar, gestionar integrantes/proyectos y revisar postulaciones únicamente del semillero donde la cuenta figura como tutor' },
    ],
  },
  {
    module: 'users',
    label: 'Usuarios',
    description: 'Cuentas de la plataforma',
    permissions: [
      { key: PERMISSIONS.USERS_READ, label: 'Ver', description: 'Consultar el listado de usuarios' },
      { key: PERMISSIONS.USERS_CREATE, label: 'Crear', description: 'Registrar usuarios manualmente' },
      { key: PERMISSIONS.USERS_UPDATE, label: 'Editar', description: 'Modificar datos y estado de cuentas' },
      { key: PERMISSIONS.USERS_DELETE, label: 'Eliminar', description: 'Eliminar cuentas de usuario' },
      { key: PERMISSIONS.USERS_ASSIGN_ROLES, label: 'Asignar roles', description: 'Cambiar los roles de un usuario' },
    ],
  },
  {
    module: 'roles',
    label: 'Roles y permisos',
    description: 'Definición de roles y sus permisos',
    permissions: [
      { key: PERMISSIONS.ROLES_READ, label: 'Ver', description: 'Consultar roles y sus permisos' },
      { key: PERMISSIONS.ROLES_CREATE, label: 'Crear', description: 'Definir nuevos roles' },
      { key: PERMISSIONS.ROLES_UPDATE, label: 'Editar', description: 'Modificar permisos de un rol' },
      { key: PERMISSIONS.ROLES_DELETE, label: 'Eliminar', description: 'Eliminar roles no protegidos' },
    ],
  },
  {
    module: 'documents',
    label: 'Gestión documental',
    description: 'Archivos del consejo alojados en Google Drive',
    permissions: [
      { key: PERMISSIONS.DOCUMENTS_READ, label: 'Ver', description: 'Explorar y descargar documentos' },
      { key: PERMISSIONS.DOCUMENTS_UPLOAD, label: 'Subir', description: 'Cargar archivos y crear carpetas' },
      { key: PERMISSIONS.DOCUMENTS_UPDATE, label: 'Editar', description: 'Renombrar y mover archivos' },
      { key: PERMISSIONS.DOCUMENTS_DELETE, label: 'Eliminar', description: 'Eliminar archivos y carpetas' },
    ],
  },
  {
    module: 'news',
    label: 'Noticias',
    description: 'Noticias y comunicados públicos',
    permissions: [
      { key: PERMISSIONS.NEWS_READ, label: 'Ver', description: 'Consultar noticias en el panel' },
      { key: PERMISSIONS.NEWS_CREATE, label: 'Crear', description: 'Publicar noticias' },
      { key: PERMISSIONS.NEWS_UPDATE, label: 'Editar', description: 'Modificar noticias publicadas' },
      { key: PERMISSIONS.NEWS_DELETE, label: 'Eliminar', description: 'Retirar noticias' },
    ],
  },
  {
    module: 'events',
    label: 'Eventos',
    description: 'Calendario de eventos académicos',
    permissions: [
      { key: PERMISSIONS.EVENTS_READ, label: 'Ver', description: 'Consultar eventos en el panel' },
      { key: PERMISSIONS.EVENTS_CREATE, label: 'Crear', description: 'Programar eventos' },
      { key: PERMISSIONS.EVENTS_UPDATE, label: 'Editar', description: 'Modificar eventos existentes' },
      { key: PERMISSIONS.EVENTS_DELETE, label: 'Eliminar', description: 'Cancelar eventos' },
    ],
  },
  {
    module: 'contact',
    label: 'Contacto',
    description: 'Mensajes recibidos desde el formulario público',
    permissions: [
      { key: PERMISSIONS.CONTACT_READ, label: 'Ver', description: 'Leer los mensajes de contacto' },
      { key: PERMISSIONS.CONTACT_UPDATE, label: 'Gestionar', description: 'Marcar como leídos o archivar' },
    ],
  },
  {
    module: 'settings',
    label: 'Configuración',
    description: 'Parámetros generales de la plataforma',
    permissions: [
      { key: PERMISSIONS.SETTINGS_READ, label: 'Ver', description: 'Consultar la configuración' },
      { key: PERMISSIONS.SETTINGS_UPDATE, label: 'Editar', description: 'Modificar la configuración' },
    ],
  },
  {
    module: 'ceis_members',
    label: 'Junta Directiva (CEIS)',
    description: 'Integrantes mostrados en la página pública "Sobre el CEIS"',
    permissions: [
      { key: PERMISSIONS.CEIS_MEMBERS_READ, label: 'Ver', description: 'Consultar el listado de integrantes en el panel' },
      { key: PERMISSIONS.CEIS_MEMBERS_CREATE, label: 'Crear', description: 'Añadir nuevos integrantes' },
      { key: PERMISSIONS.CEIS_MEMBERS_UPDATE, label: 'Editar', description: 'Modificar datos de un integrante' },
      { key: PERMISSIONS.CEIS_MEMBERS_DELETE, label: 'Eliminar', description: 'Quitar un integrante de la junta directiva' },
    ],
  },
  {
    module: 'curricula',
    label: 'Pensum',
    description: 'Versiones del plan de estudios y sus asignaturas',
    permissions: [
      { key: PERMISSIONS.CURRICULA_CREATE, label: 'Crear', description: 'Crear nuevas versiones del pensum' },
      { key: PERMISSIONS.CURRICULA_UPDATE, label: 'Editar', description: 'Editar asignaturas e importarlas desde Excel' },
      { key: PERMISSIONS.CURRICULA_DELETE, label: 'Eliminar', description: 'Eliminar una versión del pensum' },
    ],
  },
  {
    module: 'study_guides',
    label: 'Guía de estudio',
    description: 'Tips por semestre, recursos de apoyo por asignatura y el encabezado de la página pública',
    permissions: [
      { key: PERMISSIONS.STUDY_GUIDES_UPDATE, label: 'Editar', description: 'Añadir, editar y quitar tips y recursos de la guía' },
    ],
  },
  {
    module: 'grade_simulator',
    label: 'Simulador de notas',
    description: 'Calculadora de cortes y promedios para los estudiantes. Quitarlo de un rol oculta la página a sus cuentas',
    permissions: [{ key: PERMISSIONS.GRADE_SIMULATOR_USE, label: 'Usar', description: 'Abrir el simulador de notas por cortes' }],
  },
  {
    module: 'forms',
    label: 'Formularios',
    description: 'Formularios armados en el panel y publicados en Google Forms',
    permissions: [
      { key: PERMISSIONS.FORMS_READ, label: 'Ver', description: 'Consultar formularios y su número de respuestas' },
      { key: PERMISSIONS.FORMS_CREATE, label: 'Crear', description: 'Armar formularios nuevos' },
      { key: PERMISSIONS.FORMS_UPDATE, label: 'Editar', description: 'Cambiar preguntas y textos' },
      { key: PERMISSIONS.FORMS_DELETE, label: 'Eliminar', description: 'Quitarlos del panel (Google los conserva)' },
      { key: PERMISSIONS.FORMS_PUBLISH, label: 'Publicar', description: 'Publicar, cerrar y reabrir en Google Forms' },
    ],
  },
  {
    module: 'analytics',
    label: 'Analítica',
    description: 'Visitas por módulo, tipo de usuario y fecha',
    permissions: [{ key: PERMISSIONS.ANALYTICS_READ, label: 'Ver', description: 'Consultar las visitas del sitio' }],
  },
  {
    module: 'audit',
    label: 'Auditoría',
    description: 'Registro de las acciones hechas en el panel',
    permissions: [{ key: PERMISSIONS.AUDIT_READ, label: 'Ver', description: 'Consultar el registro de auditoría' }],
  },
];

/** Todas las claves en un arreglo plano (útil para sembrar el rol Superadmin). */
export const ALL_PERMISSIONS: PermissionKey[] = PERMISSION_CATALOG.flatMap((m) =>
  m.permissions.map((p) => p.key)
);

/**
 * Lo que tiene cualquier estudiante registrado (rol "estudiante"): con solo esto no hay nada
 * que hacer en el panel. Cualquier otro permiso (tutor, editor, roles nuevos…) sí da acceso.
 */
export const BASELINE_PERMISSIONS: string[] = [PERMISSIONS.SEEDBEDS_READ, PERMISSIONS.DOCUMENTS_READ, PERMISSIONS.GRADE_SIMULATOR_USE];

/** ¿La cuenta tiene algo que administrar? Decide si se ofrece el botón «Panel». */
export function canUsePanel(user: { isSuperadmin?: boolean; permissions?: string[] } | null | undefined): boolean {
  if (!user) return false;
  return Boolean(user.isSuperadmin) || (user.permissions ?? []).some((key) => !BASELINE_PERMISSIONS.includes(key));
}

/** El backend solo los admite en los roles administradores (Services/Role). */
export const RESERVED_PERMISSIONS: PermissionKey[] = [PERMISSIONS.ROLES_CREATE, PERMISSIONS.ROLES_UPDATE, PERMISSIONS.ROLES_DELETE];
export const ROLE_MANAGER_SLUGS = ['superadmin', 'admin-ceis'];

/** Etiqueta legible de una clave, con fallback a la clave cruda. */
export function permissionLabel(key: string): string {
  for (const mod of PERMISSION_CATALOG) {
    const found = mod.permissions.find((p) => p.key === key);
    if (found) return `${mod.label} · ${found.label}`;
  }
  return key;
}
