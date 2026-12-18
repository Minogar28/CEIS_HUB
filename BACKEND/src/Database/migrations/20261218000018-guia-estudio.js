const AUDIT = `
        id_empresa INTEGER,
        usuario_creacion INTEGER,
        usuario_actualizacion INTEGER,
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(),
        fecha_actualizacion TIMESTAMPTZ`;

module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(`
      -- Guía de estudio: recursos de apoyo por asignatura (videos, lecturas, tips, herramientas)
      CREATE TABLE IF NOT EXISTS academico.recursos_estudio (
        id SERIAL PRIMARY KEY,
        asignatura_id INTEGER NOT NULL REFERENCES academico.asignaturas(id) ON DELETE CASCADE,
        tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('video', 'lectura', 'tip', 'herramienta', 'otro')),
        titulo VARCHAR(160) NOT NULL,
        url TEXT,
        descripcion TEXT NOT NULL DEFAULT '',
        orden SMALLINT NOT NULL DEFAULT 0,${AUDIT}
      );
      CREATE INDEX IF NOT EXISTS idx_recursos_estudio_asignatura
        ON academico.recursos_estudio (asignatura_id, orden, id);

      -- Tips y recursos generales de un semestre del pensum (sin asignatura concreta)
      CREATE TABLE IF NOT EXISTS academico.tips_semestre (
        id SERIAL PRIMARY KEY,
        pensum_id INTEGER NOT NULL REFERENCES academico.pensums(id) ON DELETE CASCADE,
        semestre SMALLINT NOT NULL CHECK (semestre BETWEEN 1 AND 12),
        tipo VARCHAR(20) NOT NULL DEFAULT 'tip' CHECK (tipo IN ('video', 'lectura', 'tip', 'herramienta', 'otro')),
        titulo VARCHAR(160) NOT NULL,
        url TEXT,
        descripcion TEXT NOT NULL DEFAULT '',
        orden SMALLINT NOT NULL DEFAULT 0,${AUDIT}
      );
      CREATE INDEX IF NOT EXISTS idx_tips_semestre_pensum
        ON academico.tips_semestre (pensum_id, semestre, orden, id);
    `);
  },
  down: async ({ sequelize }) => {
    await sequelize.query(`
      DROP TABLE IF EXISTS academico.tips_semestre;
      DROP TABLE IF EXISTS academico.recursos_estudio;
    `);
  },
};
