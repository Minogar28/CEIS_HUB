module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(`
      -- Jornada del estudiante (como en pensums y representantes: 'day' diurna, 'night' nocturna).
      -- Nula en los registros anteriores: no se sabía la jornada.
      ALTER TABLE contenido.inscripciones_evento
        ADD COLUMN IF NOT EXISTS jornada VARCHAR(10) CHECK (jornada IN ('day', 'night'));
      ALTER TABLE semilleros.postulaciones
        ADD COLUMN IF NOT EXISTS jornada VARCHAR(10) CHECK (jornada IN ('day', 'night'));
      ALTER TABLE semilleros.integrantes
        ADD COLUMN IF NOT EXISTS jornada VARCHAR(10) CHECK (jornada IN ('day', 'night'));
      COMMENT ON COLUMN contenido.inscripciones_evento.jornada IS 'Jornada del estudiante: day (diurna) o night (nocturna)';
      COMMENT ON COLUMN semilleros.postulaciones.jornada IS 'Jornada del estudiante: day (diurna) o night (nocturna)';
      COMMENT ON COLUMN semilleros.integrantes.jornada IS 'Jornada del estudiante: day (diurna) o night (nocturna)';
    `);
  },
  down: async ({ sequelize }) => {
    await sequelize.query(`
      ALTER TABLE contenido.inscripciones_evento DROP COLUMN IF EXISTS jornada;
      ALTER TABLE semilleros.postulaciones DROP COLUMN IF EXISTS jornada;
      ALTER TABLE semilleros.integrantes DROP COLUMN IF EXISTS jornada;
    `);
  },
};
