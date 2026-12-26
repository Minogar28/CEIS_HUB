const config = require('../../Config');
const { ALL_PERMISSIONS } = require('../../Shared/permissions');

const prefix = (p) => ALL_PERMISSIONS.filter((k) => k.startsWith(`${p}.`));

/** Roles de sistema del contrato (§3). No se pueden borrar ni renombrar. */
const SYSTEM_ROLES = [
  {
    slug: 'superadmin',
    name: 'Superadministrador',
    description: 'Acceso total a la plataforma',
    permissions: ALL_PERMISSIONS,
  },
  {
    slug: 'admin-ceis',
    name: 'Administrador CEIS',
    description: 'Gestiona contenidos, semilleros, documentos, roles y la junta directiva',
    permissions: [
      ...prefix('seedbeds'),
      ...prefix('documents'),
      ...prefix('news'),
      ...prefix('events'),
      ...prefix('ceis_members'),
      ...prefix('contact'),
      ...prefix('curricula'),
      ...prefix('study_guides'),
      ...prefix('grade_simulator'),
      ...prefix('roles'),
      'users.read',
      'settings.read',
    ],
  },
  {
    slug: 'estudiante',
    name: 'Estudiante',
    description: 'Rol por defecto de las cuentas registradas',
    permissions: ['seedbeds.read', 'documents.read', 'grade_simulator.use'],
  },
  {
    slug: 'tutor',
    name: 'Docente Tutor',
    description: 'Gestiona únicamente el semillero que tutora',
    permissions: ['seedbeds.read', 'seedbeds.manage_own', 'documents.read', 'grade_simulator.use'],
  },
  {
    slug: 'miembro-ceis',
    name: 'Miembro CEIS',
    description: 'Integrantes de la junta directiva y representantes de semestre; la cuenta se crea al registrarlos',
    permissions: ['seedbeds.read', 'documents.read', 'grade_simulator.use'],
  },
];

/** Crea (o marca como de sistema) cada rol y le da sus permisos. Idempotente. */
const upsertRoles = async (sequelize, roles) => {
    for (const role of roles) {
      const [[existing]] = await sequelize.query(
        'SELECT id FROM seguridad.roles WHERE slug = :slug AND COALESCE(id_empresa, 0) = :companyId',
        { replacements: { slug: role.slug, companyId: config.companyId } }
      );
      let roleId = existing && existing.id;
      if (roleId) {
        await sequelize.query('UPDATE seguridad.roles SET is_system = true WHERE id = :roleId', {
          replacements: { roleId },
        });
      } else {
        const [[created]] = await sequelize.query(
          `INSERT INTO seguridad.roles (nombre, slug, descripcion, activo, is_system, id_empresa, fecha_creacion, fecha_actualizacion)
           VALUES (:name, :slug, :description, true, true, :companyId, now(), now()) RETURNING id`,
          { replacements: { ...role, companyId: config.companyId } }
        );
        roleId = created.id;
      }

      await sequelize.query(
        `INSERT INTO seguridad.rol_permiso (rol_id, permiso_id, id_empresa, estado_activo, fecha_asignacion, fecha_creacion, fecha_actualizacion)
         SELECT :roleId, p.id, :companyId, true, now(), now(), now()
           FROM seguridad.permisos p
          WHERE p.codigo IN (:permissions)
         ON CONFLICT (rol_id, permiso_id) DO NOTHING`,
        { replacements: { roleId, companyId: config.companyId, permissions: role.permissions } }
      );
    }
};

module.exports = {
  SYSTEM_ROLES,
  upsertRoles,
  up: async ({ sequelize }) => upsertRoles(sequelize, SYSTEM_ROLES),
};
