module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(`
      CREATE SCHEMA IF NOT EXISTS institucional;
      CREATE TABLE IF NOT EXISTS institucional.integrantes_mesa (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(120) NOT NULL,
        cargo VARCHAR(120) NOT NULL,
        semestre SMALLINT NOT NULL CHECK (semestre BETWEEN 1 AND 12),
        email VARCHAR(255) NOT NULL,
        biografia TEXT NOT NULL DEFAULT '',
        avatar_url TEXT,
        github_url TEXT,
        linkedin_url TEXT,
        es_ejecutivo BOOLEAN NOT NULL DEFAULT false,
        orden INTEGER NOT NULL DEFAULT 0,
        id_empresa INTEGER,
        usuario_creacion INTEGER,
        usuario_actualizacion INTEGER,
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(),
        fecha_actualizacion TIMESTAMPTZ
      );
      CREATE INDEX IF NOT EXISTS idx_integrantes_mesa_orden ON institucional.integrantes_mesa (id_empresa, orden);
    `);
  },
  down: async ({ sequelize }) => {
    await sequelize.query('DROP SCHEMA IF EXISTS institucional CASCADE;');
  },
};
