module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(`
      -- Jornada del pensum (como en representantes: 'day' diurna, 'night' nocturna).
      -- Los pensums que ya existen quedan como diurnos.
      ALTER TABLE academico.pensums
        ADD COLUMN IF NOT EXISTS jornada VARCHAR(10) NOT NULL DEFAULT 'day'
        CHECK (jornada IN ('day', 'night'));
      COMMENT ON COLUMN academico.pensums.anio IS 'Año de creación del pensum';
    `);
  },
  down: async ({ sequelize }) => {
    await sequelize.query('ALTER TABLE academico.pensums DROP COLUMN IF EXISTS jornada;');
  },
};
