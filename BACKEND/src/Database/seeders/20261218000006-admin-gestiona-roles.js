const config = require('../../Config');

/** El Administrador CEIS gestiona roles, también en instalaciones previas. Idempotente. */
module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(
      `INSERT INTO seguridad.rol_permiso (rol_id, permiso_id, id_empresa, estado_activo, fecha_asignacion, fecha_creacion, fecha_actualizacion)
       SELECT r.id, p.id, :companyId, true, now(), now(), now()
         FROM seguridad.roles r
         JOIN seguridad.permisos p ON p.codigo IN ('roles.read', 'roles.create', 'roles.update', 'roles.delete')
        WHERE r.slug = 'admin-ceis' AND COALESCE(r.id_empresa, 0) = COALESCE(:companyId, 0)
       ON CONFLICT (rol_id, permiso_id) DO NOTHING`,
      { replacements: { companyId: config.companyId } }
    );
  },
};
