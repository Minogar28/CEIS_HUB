const { DataTypes } = require('sequelize');

/**
 * Convención de nombres:
 *   - BD:   snake_case en español (convención existente del schema `seguridad`).
 *   - Código y API: camelCase en inglés, idéntico a los tipos del frontend.
 * El Model es el ÚNICO lugar que conoce ambos nombres (vía `field`).
 */

const id = () => ({ type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true });

const timestamps = () => ({
  createdAt: { type: DataTypes.DATE, field: 'fecha_creacion' },
  updatedAt: { type: DataTypes.DATE, field: 'fecha_actualizacion' },
});

/** Multi-empresa + auditoría de autoría + timestamps. */
const audit = () => ({
  companyId: { type: DataTypes.INTEGER, field: 'id_empresa' },
  createdBy: { type: DataTypes.INTEGER, field: 'usuario_creacion' },
  updatedBy: { type: DataTypes.INTEGER, field: 'usuario_actualizacion' },
  ...timestamps(),
});

module.exports = { id, timestamps, audit, DataTypes };
