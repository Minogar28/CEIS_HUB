/** Un periodo puede tener varias fotos de grupo; la que había pasa a ser la primera. */
module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.query(`
      ALTER TABLE institucional.periodos_mesa ADD COLUMN IF NOT EXISTS fotos_grupo TEXT[] NOT NULL DEFAULT '{}';
      UPDATE institucional.periodos_mesa SET fotos_grupo = ARRAY[foto_grupo_url]
       WHERE foto_grupo_url IS NOT NULL AND foto_grupo_url <> '' AND cardinality(fotos_grupo) = 0;
      ALTER TABLE institucional.periodos_mesa DROP COLUMN IF EXISTS foto_grupo_url;
    `);
  },
  down: async ({ sequelize }) => {
    await sequelize.query(`
      ALTER TABLE institucional.periodos_mesa ADD COLUMN IF NOT EXISTS foto_grupo_url TEXT;
      UPDATE institucional.periodos_mesa SET foto_grupo_url = fotos_grupo[1] WHERE cardinality(fotos_grupo) > 0;
      ALTER TABLE institucional.periodos_mesa DROP COLUMN IF EXISTS fotos_grupo;
    `);
  },
};
