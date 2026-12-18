const sequelize = require('../../Database/postgres/sequelize');
const { id, DataTypes } = require('../attributes');

/** Sesión de un navegador. Guarda el hash del refresh token vigente y el del anterior. */
const Session = sequelize.define(
  'Session',
  {
    id: id(),
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'usuario_id' },
    tokenHash: { type: DataTypes.CHAR(64), allowNull: false, field: 'token_hash' },
    previousTokenHash: { type: DataTypes.CHAR(64), field: 'token_hash_anterior' },
    rotatedAt: { type: DataTypes.DATE, field: 'rotado_en' },
    expiresAt: { type: DataTypes.DATE, allowNull: false, field: 'expira_en' },
    revokedAt: { type: DataTypes.DATE, field: 'revocada_en' },
    createdAt: { type: DataTypes.DATE, field: 'fecha_creacion' },
  },
  { schema: 'seguridad', tableName: 'sesiones', updatedAt: false }
);

module.exports = Session;
