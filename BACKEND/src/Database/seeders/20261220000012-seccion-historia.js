const config = require('../../Config');
const content = require('./data/contenido-sitio.json');

const KEY = 'module:about';
const HISTORY = content.modules.about.find((s) => s.key === 'history');

/**
 * Agrega la sección «Nuestra historia» a Sobre el CEIS donde el contenido ya existía: la ubica
 * después de los pilares, sin momentos, y deja intacto lo demás. Si ya está, no hace nada.
 */
module.exports = {
  up: async ({ sequelize }) => {
    const [rows] = await sequelize.query(
      `SELECT id, valor FROM institucional.configuracion_sitio
        WHERE clave = :key AND COALESCE(id_empresa, 0) = COALESCE(:companyId, 0)`,
      { replacements: { key: KEY, companyId: config.companyId } }
    );
    for (const row of rows) {
      const sections = row.valor?.sections ?? [];
      if (sections.some((s) => s.key === 'history')) continue;
      const after = sections.findIndex((s) => s.key === 'pillars');
      sections.splice(after + 1, 0, HISTORY);
      await sequelize.query(
        `UPDATE institucional.configuracion_sitio SET valor = CAST(:value AS JSONB), fecha_actualizacion = now() WHERE id = :id`,
        { replacements: { id: row.id, value: JSON.stringify({ ...row.valor, sections }) } }
      );
    }
  },
};
