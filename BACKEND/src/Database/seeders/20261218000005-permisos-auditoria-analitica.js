const config = require('../../Config');
const catalog = require('./20261218000001-permisos');

/** Añade los permisos de auditoría y analítica al superadministrador en instalaciones previas. Idempotente. */
module.exports = {
  up: async ({ sequelize }) => {
    await catalog.up({ sequelize });
    await sequelize.query(
      `INSERT INTO seguridad.rol_permiso (rol_id, permiso_id, id_empresa, estado_activo, fecha_asignacion, fecha_creacion, fecha_actualizacion)
       SELECT r.id, p.id, :companyId, true, now(), now(), now()
         FROM seguridad.roles r
         JOIN seguridad.permisos p ON p.codigo IN ('audit.read', 'analytics.read')
        WHERE r.slug = 'superadmin' AND COALESCE(r.id_empresa, 0) = COALESCE(:companyId, 0)
       ON CONFLICT (rol_id, permiso_id) DO NOTHING`,
      { replacements: { companyId: config.companyId } }
    );
  },
};
