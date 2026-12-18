const bcrypt = require('bcryptjs');
const config = require('../../Config');
const logger = require('../../Shared/logger');

/**
 * Garantiza una cuenta superadministradora.
 * - Si SEED_ADMIN_EMAIL existe en BD, solo le asigna el rol superadmin (no toca su clave).
 * - Si no existe y hay SEED_ADMIN_PASSWORD, la crea.
 * Las credenciales nunca están en el código: salen del .env.
 */
module.exports = {
  up: async ({ sequelize }) => {
    const { adminEmail, adminPassword } = config.seed;
    if (!adminEmail) {
      logger.warn('SEED_ADMIN_EMAIL vacío: no se siembra superadministrador');
      return;
    }

    const [[existing]] = await sequelize.query(
      'SELECT id FROM seguridad.usuarios WHERE lower(email) = lower(:email)',
      { replacements: { email: adminEmail } }
    );
    let userId = existing && existing.id;

    if (!userId) {
      if (!adminPassword) {
        logger.warn('SEED_ADMIN_PASSWORD vacío: no se crea el superadministrador');
        return;
      }
      const hash = await bcrypt.hash(adminPassword, config.auth.bcryptRounds);
      const [[created]] = await sequelize.query(
        `INSERT INTO seguridad.usuarios (nombre_usuario, email, password_hash, activo, nombres, apellidos, id_empresa, fecha_creacion, fecha_actualizacion)
         VALUES (:username, lower(:email), :hash, true, 'Super', 'Administrador', :companyId, now(), now()) RETURNING id`,
        { replacements: { username: adminEmail.split('@')[0], email: adminEmail, hash, companyId: config.companyId } }
      );
      userId = created.id;
    }

    await sequelize.query(
      `INSERT INTO seguridad.usuario_rol (usuario_id, rol_id, id_empresa, estado_activo, fecha_asignacion, fecha_creacion, fecha_actualizacion)
       SELECT :userId, r.id, :companyId, true, now(), now(), now()
         FROM seguridad.roles r WHERE r.slug = 'superadmin' AND COALESCE(r.id_empresa, 0) = :companyId
       ON CONFLICT (usuario_id, rol_id) DO UPDATE SET estado_activo = true`,
      { replacements: { userId, companyId: config.companyId } }
    );
  },
};
