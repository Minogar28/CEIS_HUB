const config = require('../../Config');
const content = require('./data/contenido-sitio.json');

const KEY = 'module:home';
const initial = Object.fromEntries(content.modules.home.map((s) => [s.key, s]));

/**
 * Los botones de la bienvenida y el texto sobre las noticias del carrusel estaban fijos en el
 * código. En una BD que ya tiene la portada guardada se agregan solo si faltan: nunca se pisa
 * lo editado en Configuración. Idempotente.
 */
module.exports = {
  up: async ({ sequelize }) => {
    const [rows] = await sequelize.query(
      `SELECT id, valor FROM institucional.configuracion_sitio
        WHERE clave = :key AND COALESCE(id_empresa, 0) = COALESCE(:companyId, 0)`,
      { replacements: { key: KEY, companyId: config.companyId } }
    );
    if (!rows.length) return; // sin fila, el seeder del contenido inicial ya trae todo
    const { id, valor } = rows[0];
    let changed = false;
    const sections = (valor.sections || []).map((section) => {
      if (section.key === 'hero' && !(section.items || []).length) {
        changed = true;
        return { ...section, items: initial.hero.items };
      }
      if (section.key === 'news' && !section.eyebrow) {
        changed = true;
        return { ...section, eyebrow: initial.news.eyebrow };
      }
      return section;
    });
    if (!changed) return;
    await sequelize.query(
      `UPDATE institucional.configuracion_sitio SET valor = CAST(:value AS JSONB), fecha_actualizacion = now() WHERE id = :id`,
      { replacements: { id, value: JSON.stringify({ ...valor, sections }) } }
    );
  },
};
