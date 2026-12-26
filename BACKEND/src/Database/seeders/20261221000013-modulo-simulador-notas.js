const config = require('../../Config');
const catalog = require('./20261218000001-permisos');

const ROLES = ['superadmin', 'admin-ceis', 'estudiante', 'tutor', 'miembro-ceis'];

/**
 * El simulador de notas deja de ser parte de la guía de estudio y pasa a ser un módulo propio
 * con el permiso grade_simulator.use. Lo crea y se lo da a los roles de sistema, para que nadie
 * pierda el acceso que tenía; desde Roles se puede quitar a cualquiera. Idempotente.
 */
module.exports = {
  up: async ({ sequelize }) => {
    await catalog.up({ sequelize });
    await sequelize.query(
      `INSERT INTO seguridad.rol_permiso (rol_id, permiso_id, id_empresa, estado_activo, fecha_asignacion, fecha_creacion, fecha_actualizacion)
       SELECT r.id, p.id, :companyId, true, now(), now(), now()
         FROM seguridad.roles r
         JOIN seguridad.permisos p ON p.codigo = 'grade_simulator.use'
        WHERE r.slug IN (:roles) AND COALESCE(r.id_empresa, 0) = COALESCE(:companyId, 0)
       ON CONFLICT (rol_id, permiso_id) DO NOTHING`,
      { replacements: { roles: ROLES, companyId: config.companyId } }
    );
  },
};
