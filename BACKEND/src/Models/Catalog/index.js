const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

/** Entrada de un catálogo editable: área, línea de investigación, categoría o tipo (institucional.catalogos). */
const Catalog = sequelize.define(
  'Catalog',
  {
    id: id(),
    type: { type: DataTypes.STRING(30), allowNull: false, field: 'tipo' },
    key: { type: DataTypes.STRING(60), allowNull: false, field: 'clave' },
    name: { type: DataTypes.STRING(80), allowNull: false, field: 'nombre' },
    color: { type: DataTypes.STRING(7), allowNull: true, field: 'color' },
    order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'orden' },
    ...audit(),
  },
  { schema: 'institucional', tableName: 'catalogos' }
);

module.exports = Catalog;
