const { PERMISSION_CATALOG } = require('../../Shared/permissions');

/** Siembra (o actualiza) el catálogo completo de permisos. Idempotente. */
module.exports = {
  up: async ({ sequelize }) => {
    const rows = PERMISSION_CATALOG.flatMap((group) =>
      Object.entries(group.keys).map(([key, name]) => ({ key, name, module: group.module }))
    );
    for (const row of rows) {
      await sequelize.query(
        `INSERT INTO seguridad.permisos (nombre, codigo, modulo, activo, fecha_creacion, fecha_actualizacion)
         VALUES (:name, :key, :module, true, now(), now())
         ON CONFLICT (codigo) DO UPDATE SET nombre = EXCLUDED.nombre, modulo = EXCLUDED.modulo`,
        { replacements: row }
      );
    }
  },
};
