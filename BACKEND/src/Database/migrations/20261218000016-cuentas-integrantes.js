/**
 * Cada integrante de la junta y cada representante tiene su cuenta: se guarda su código estudiantil
 * (la contraseña inicial) y el usuario creado. La cuenta debe cambiar la clave en el primer ingreso.
 */
module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(`
      ALTER TABLE institucional.integrantes_mesa
        ADD COLUMN IF NOT EXISTS codigo_estudiante VARCHAR(20),
        ADD COLUMN IF NOT EXISTS usuario_id INTEGER REFERENCES seguridad.usuarios(id) ON DELETE SET NULL;
      ALTER TABLE institucional.representantes_semestre
        ADD COLUMN IF NOT EXISTS codigo_estudiante VARCHAR(20),
        ADD COLUMN IF NOT EXISTS usuario_id INTEGER REFERENCES seguridad.usuarios(id) ON DELETE SET NULL;
      ALTER TABLE seguridad.usuarios
        ADD COLUMN IF NOT EXISTS debe_cambiar_clave BOOLEAN NOT NULL DEFAULT false;
    `);
  },
  down: async ({ sequelize }) => {
    await sequelize.query(`
      ALTER TABLE institucional.integrantes_mesa DROP COLUMN IF EXISTS codigo_estudiante, DROP COLUMN IF EXISTS usuario_id;
      ALTER TABLE institucional.representantes_semestre DROP COLUMN IF EXISTS codigo_estudiante, DROP COLUMN IF EXISTS usuario_id;
      ALTER TABLE seguridad.usuarios DROP COLUMN IF EXISTS debe_cambiar_clave;
    `);
  },
};
