const AUDIT = `
        id_empresa INTEGER,
        usuario_creacion INTEGER,
        usuario_actualizacion INTEGER,
        fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT now(),
        fecha_actualizacion TIMESTAMPTZ`;

module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(`
      -- Periodos de la Mesa Directiva (ej. 2025-2026). Solo uno vigente por empresa.
      CREATE TABLE IF NOT EXISTS institucional.periodos_mesa (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(60) NOT NULL,
        fecha_inicio DATE NOT NULL,
        fecha_fin DATE,
        descripcion TEXT NOT NULL DEFAULT '',
        foto_grupo_url TEXT,
        vigente BOOLEAN NOT NULL DEFAULT false,${AUDIT},
        CHECK (fecha_fin IS NULL OR fecha_fin >= fecha_inicio)
      );
      CREATE UNIQUE INDEX IF NOT EXISTS uq_periodos_mesa_nombre ON institucional.periodos_mesa (COALESCE(id_empresa, 0), lower(nombre));
      CREATE UNIQUE INDEX IF NOT EXISTS uq_periodos_mesa_vigente ON institucional.periodos_mesa (COALESCE(id_empresa, 0)) WHERE vigente;

      ALTER TABLE institucional.integrantes_mesa
        ADD COLUMN IF NOT EXISTS periodo_id INTEGER REFERENCES institucional.periodos_mesa(id) ON DELETE CASCADE,
        ADD COLUMN IF NOT EXISTS activo BOOLEAN NOT NULL DEFAULT true;
      CREATE INDEX IF NOT EXISTS idx_integrantes_mesa_periodo ON institucional.integrantes_mesa (periodo_id, activo);

      -- Representantes estudiantiles por semestre (1-10) y jornada
      CREATE TABLE IF NOT EXISTS institucional.representantes_semestre (
        id SERIAL PRIMARY KEY,
        periodo_id INTEGER NOT NULL REFERENCES institucional.periodos_mesa(id) ON DELETE CASCADE,
        semestre SMALLINT NOT NULL CHECK (semestre BETWEEN 1 AND 10),
        jornada VARCHAR(10) NOT NULL CHECK (jornada IN ('day', 'night')),
        nombre VARCHAR(120) NOT NULL,
        email VARCHAR(255),
        foto_url TEXT,
        activo BOOLEAN NOT NULL DEFAULT true,${AUDIT}
      );
      CREATE INDEX IF NOT EXISTS idx_representantes_periodo ON institucional.representantes_semestre (periodo_id, jornada, semestre);
    `);

    // Los integrantes que ya existían quedan en un periodo vigente creado para ellos
    await sequelize.query(`
      WITH empresas AS (
        SELECT DISTINCT id_empresa FROM institucional.integrantes_mesa WHERE periodo_id IS NULL
      ), creados AS (
        INSERT INTO institucional.periodos_mesa (nombre, fecha_inicio, vigente, id_empresa)
        SELECT 'Periodo ' || EXTRACT(YEAR FROM now())::int, date_trunc('year', now())::date, true, id_empresa FROM empresas
        RETURNING id, id_empresa
      )
      UPDATE institucional.integrantes_mesa m SET periodo_id = c.id
      FROM creados c WHERE m.periodo_id IS NULL AND m.id_empresa IS NOT DISTINCT FROM c.id_empresa;
    `);
    await sequelize.query('ALTER TABLE institucional.integrantes_mesa ALTER COLUMN periodo_id SET NOT NULL;');
  },
  down: async ({ sequelize }) => {
    await sequelize.query(`
      DROP TABLE IF EXISTS institucional.representantes_semestre;
      ALTER TABLE institucional.integrantes_mesa DROP COLUMN IF EXISTS periodo_id, DROP COLUMN IF EXISTS activo;
      DROP TABLE IF EXISTS institucional.periodos_mesa;
    `);
  },
};
