/**
 * Verificación del correo en el auto-registro: la cuenta nace sin verificar y no puede entrar hasta
 * abrir el enlace que llega al correo. Las cuentas existentes (y las que crea un administrador o la
 * Junta) quedan como verificadas. Los enlaces de verificación reutilizan la tabla de restablecimientos
 * con un propósito distinto, para que un enlace no sirva para lo otro.
 */
module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(`
      ALTER TABLE seguridad.usuarios
        ADD COLUMN IF NOT EXISTS correo_verificado BOOLEAN NOT NULL DEFAULT true;
      ALTER TABLE seguridad.restablecimientos_clave
        ADD COLUMN IF NOT EXISTS proposito VARCHAR(20) NOT NULL DEFAULT 'clave';
    `);
  },
  down: async ({ sequelize }) => {
    await sequelize.query(`
      ALTER TABLE seguridad.usuarios DROP COLUMN IF EXISTS correo_verificado;
      ALTER TABLE seguridad.restablecimientos_clave DROP COLUMN IF EXISTS proposito;
    `);
  },
};
