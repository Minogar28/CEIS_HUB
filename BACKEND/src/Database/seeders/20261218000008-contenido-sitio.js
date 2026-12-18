const config = require('../../Config');
const content = require('./data/contenido-sitio.json');

const MODULE_PREFIX = 'module:';

/** Filas iniciales del contenido de las páginas y del pie: clave → valor guardado. */
const initialRows = () => [
  ['footer', content.footer],
  ...Object.entries(content.modules).map(([module, sections]) => [MODULE_PREFIX + module, { sections }]),
];

/**
 * Carga el contenido inicial de las páginas públicas en la BD. Solo inserta lo que falta:
 * nunca pisa lo que ya se editó en Configuración. Idempotente.
 */
module.exports = {
  initialRows,
  up: async ({ sequelize }) => {
    for (const [key, value] of initialRows()) {
      await sequelize.query(
        `INSERT INTO institucional.configuracion_sitio (clave, valor, id_empresa, fecha_creacion, fecha_actualizacion)
         SELECT :key, CAST(:value AS JSONB), :companyId, now(), now()
          WHERE NOT EXISTS (
            SELECT 1 FROM institucional.configuracion_sitio
             WHERE clave = :key AND COALESCE(id_empresa, 0) = COALESCE(:companyId, 0)
          )`,
        { replacements: { key, value: JSON.stringify(value), companyId: config.companyId } }
      );
    }
  },
};
