const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

/** Ajuste del sitio por clave (institucional.configuracion_sitio). */
const SiteSetting = sequelize.define(
  'SiteSetting',
  {
    id: id(),
    key: { type: DataTypes.STRING(60), allowNull: false, field: 'clave' },
    value: { type: DataTypes.JSONB, allowNull: false, field: 'valor' },
    ...audit(),
  },
  { schema: 'institucional', tableName: 'configuracion_sitio' }
);

module.exports = SiteSetting;
