const AUDIT = `
        id_empresa INTEGER,
        usuario_creacion INTEGER,
        usuario_actualizacion INTEGER,
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(),
        fecha_actualizacion TIMESTAMPTZ`;

module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(`
      CREATE SCHEMA IF NOT EXISTS academico;

      -- Varias versiones del plan de estudios; puede haber más de una vigente a la vez
      CREATE TABLE IF NOT EXISTS academico.pensums (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(120) NOT NULL,
        codigo VARCHAR(40) NOT NULL,
        anio INTEGER NOT NULL CHECK (anio BETWEEN 1950 AND 2100),
        descripcion TEXT NOT NULL DEFAULT '',
        vigente BOOLEAN NOT NULL DEFAULT true,${AUDIT}
      );
      CREATE UNIQUE INDEX IF NOT EXISTS uq_pensums_codigo ON academico.pensums (COALESCE(id_empresa, 0), lower(codigo));

      CREATE TABLE IF NOT EXISTS academico.asignaturas (
        id SERIAL PRIMARY KEY,
        pensum_id INTEGER NOT NULL REFERENCES academico.pensums(id) ON DELETE CASCADE,
        codigo VARCHAR(20) NOT NULL,
        nombre VARCHAR(160) NOT NULL,
        semestre SMALLINT NOT NULL CHECK (semestre BETWEEN 1 AND 12),
        creditos SMALLINT NOT NULL CHECK (creditos BETWEEN 0 AND 20),
        area VARCHAR(20) NOT NULL CHECK (area IN ('software', 'math', 'networks', 'data', 'humanities')),
        descripcion TEXT NOT NULL DEFAULT '',
        es_electiva BOOLEAN NOT NULL DEFAULT false,
        temas TEXT[] NOT NULL DEFAULT '{}',
        -- Códigos de asignaturas del MISMO pensum
        prerrequisitos TEXT[] NOT NULL DEFAULT '{}',${AUDIT},
        UNIQUE (pensum_id, codigo)
      );
      CREATE INDEX IF NOT EXISTS idx_asignaturas_pensum ON academico.asignaturas (pensum_id, semestre, codigo);

      -- Ajustes del sitio editables por el superadministrador (p. ej. el pie de página)
      CREATE TABLE IF NOT EXISTS institucional.configuracion_sitio (
        id SERIAL PRIMARY KEY,
        clave VARCHAR(60) NOT NULL,
        valor JSONB NOT NULL,${AUDIT}
      );
      CREATE UNIQUE INDEX IF NOT EXISTS uq_configuracion_sitio_clave
        ON institucional.configuracion_sitio (COALESCE(id_empresa, 0), clave);
    `);
  },
  down: async ({ sequelize }) => {
    await sequelize.query(`
      DROP TABLE IF EXISTS institucional.configuracion_sitio;
      DROP SCHEMA IF EXISTS academico CASCADE;
    `);
  },
};
