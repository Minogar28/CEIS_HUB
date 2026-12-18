/** Sustituye el nombre del órgano en textos ya guardados, respetando mayúsculas. */
const rename = (column, from, to) =>
  `replace(replace(replace(${column}, '${from} Directiva', '${to} Directiva'), '${from} directiva', '${to} directiva'), '${from.toLowerCase()} directiva', '${to.toLowerCase()} directiva')`;

const renameTexts = async (sequelize, from, to, transaction) => {
  const like = `'%${from} directiva%'`;
  await sequelize.query(
    `
    UPDATE seguridad.permisos SET nombre = ${rename('nombre', from, to)}, modulo = ${rename('modulo', from, to)}
     WHERE nombre ILIKE ${like} OR modulo ILIKE ${like};
    UPDATE seguridad.roles SET descripcion = ${rename('descripcion', from, to)} WHERE descripcion ILIKE ${like};
    UPDATE institucional.configuracion_sitio SET valor = ${rename('valor::text', from, to)}::jsonb WHERE valor::text ILIKE ${like};
    `,
    { transaction }
  );
};

module.exports = {
  up: async ({ sequelize }) => {
    await sequelize.transaction(async (transaction) => {
      // Foto de perfil de la cuenta (`/api/files/:uuid`); solo la escribe POST /auth/me/avatar
      await sequelize.query('ALTER TABLE seguridad.usuarios ADD COLUMN IF NOT EXISTS avatar_url VARCHAR(500);', { transaction });
      await renameTexts(sequelize, 'Mesa', 'Junta', transaction);
    });
  },
  down: async ({ sequelize }) => {
    await sequelize.transaction(async (transaction) => {
      await renameTexts(sequelize, 'Junta', 'Mesa', transaction);
      await sequelize.query('ALTER TABLE seguridad.usuarios DROP COLUMN IF EXISTS avatar_url;', { transaction });
    });
  },
};
