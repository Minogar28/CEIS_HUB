const config = require('../../Config');
const catalog = require('./20261218000001-permisos');
const siteContent = require('./20261218000008-contenido-sitio');

const GUIDE = ['study_guides.update'];
const ROLE_GRANTS = { superadmin: GUIDE, 'admin-ceis': GUIDE };

/**
 * La guía de estudio deja de depender de curricula.update y pasa a ser un módulo propio:
 * crea el permiso study_guides.update, se lo da por defecto al Superadministrador y al
 * Administrador CEIS, y agrega el encabezado editable de la página (module:studyguide)
 * sin pisar lo que ya exista. Idempotente.
 */
module.exports = {
  up: async ({ sequelize }) => {
    await catalog.up({ sequelize });
    for (const [slug, permissions] of Object.entries(ROLE_GRANTS)) {
      await sequelize.query(
        `INSERT INTO seguridad.rol_permiso (rol_id, permiso_id, id_empresa, estado_activo, fecha_asignacion, fecha_creacion, fecha_actualizacion)
         SELECT r.id, p.id, :companyId, true, now(), now(), now()
           FROM seguridad.roles r
           JOIN seguridad.permisos p ON p.codigo IN (:permissions)
          WHERE r.slug = :slug AND COALESCE(r.id_empresa, 0) = COALESCE(:companyId, 0)
         ON CONFLICT (rol_id, permiso_id) DO NOTHING`,
        { replacements: { slug, permissions, companyId: config.companyId } }
      );
    }
    await siteContent.up({ sequelize });
  },
};
