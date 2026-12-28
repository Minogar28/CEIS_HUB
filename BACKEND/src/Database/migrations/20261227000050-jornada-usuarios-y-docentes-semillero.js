/**
 * - usuarios.jornada: jornada del estudiante, como en postulaciones y representantes.
 * - semilleros.docentes: docentes a cargo por nombre, para los que aún no tienen cuenta de tutor.
 * - semilleros.fecha_fundacion pasa a ser opcional: de los semilleros precargados no se conoce.
 */
module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(`
      ALTER TABLE seguridad.usuarios
        ADD COLUMN IF NOT EXISTS jornada VARCHAR(10) CHECK (jornada IN ('day', 'night'));
      COMMENT ON COLUMN seguridad.usuarios.jornada IS 'Jornada del estudiante: day (diurna) o night (nocturna)';
      ALTER TABLE semilleros.semilleros
        ADD COLUMN IF NOT EXISTS docentes TEXT[] NOT NULL DEFAULT '{}',
        ALTER COLUMN fecha_fundacion DROP NOT NULL;
    `);
  },
  down: async ({ sequelize }) => {
    await sequelize.query(`
      UPDATE semilleros.semilleros SET fecha_fundacion = fecha_creacion::date WHERE fecha_fundacion IS NULL;
      ALTER TABLE semilleros.semilleros
        ALTER COLUMN fecha_fundacion SET NOT NULL,
        DROP COLUMN IF EXISTS docentes;
      ALTER TABLE seguridad.usuarios DROP COLUMN IF EXISTS jornada;
    `);
  },
};
