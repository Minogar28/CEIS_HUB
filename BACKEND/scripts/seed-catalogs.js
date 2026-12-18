/**
 * Catálogos de ejemplo (áreas, líneas, categorías y tipos) para el demo y las pruebas.
 * Una instalación real arranca sin ellos: se crean en el panel (Sistema → Catálogos).
 */
const slugify = require('../src/Shared/slugify');
const data = require('./demo-catalogs.json');

const seedCatalogs = async (sequelize, companyId) => {
  for (const [type, entries] of Object.entries(data)) {
    for (const [i, entry] of entries.entries()) {
      const { key, name, color } = typeof entry === 'string' ? { key: slugify(entry), name: entry } : entry;
      await sequelize.query(
        `INSERT INTO institucional.catalogos (tipo, clave, nombre, color, orden, id_empresa, fecha_creacion)
         VALUES (:type, :key, :name, :color, :order, :companyId, now()) ON CONFLICT DO NOTHING`,
        { replacements: { type, key, name, color: color || null, order: i + 1, companyId: companyId ?? null } }
      );
    }
  }
};

module.exports = { seedCatalogs };
