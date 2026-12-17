module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(`
      CREATE SCHEMA IF NOT EXISTS auditoria;
      CREATE TABLE IF NOT EXISTS auditoria.registros (
        id BIGSERIAL PRIMARY KEY,
        usuario_id INTEGER REFERENCES seguridad.usuarios(id) ON DELETE SET NULL,
        accion VARCHAR(80) NOT NULL,
        entidad VARCHAR(80) NOT NULL,
        entidad_id VARCHAR(80),
        metadatos JSONB NOT NULL DEFAULT '{}'::jsonb,
        ip VARCHAR(64),
        id_empresa INTEGER,
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE INDEX IF NOT EXISTS idx_registros_usuario_fecha ON auditoria.registros (usuario_id, fecha_creacion DESC);
      CREATE INDEX IF NOT EXISTS idx_registros_entidad ON auditoria.registros (entidad, entidad_id);
    `);
  },
  down: async ({ sequelize }) => {
    await sequelize.query('DROP SCHEMA IF EXISTS auditoria CASCADE;');
  },
};
