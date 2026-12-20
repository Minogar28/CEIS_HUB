const sequelize = require('../../Database/postgres/sequelize');
const { id, DataTypes } = require('../attributes');

const PasswordReset = sequelize.define(
  'PasswordReset',
  {
    id: id(),
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'usuario_id' },
    tokenHash: { type: DataTypes.CHAR(64), allowNull: false, field: 'token_hash' },
    expiresAt: { type: DataTypes.DATE, allowNull: false, field: 'expira_en' },
    /** 'clave' (restablecer/definir contraseña) o 'correo' (verificar el correo del registro). */
    purpose: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'clave', field: 'proposito' },
    usedAt: { type: DataTypes.DATE, field: 'usado_en' },
    createdAt: { type: DataTypes.DATE, field: 'fecha_creacion' },
  },
  { schema: 'seguridad', tableName: 'restablecimientos_clave', updatedAt: false }
);

module.exports = PasswordReset;
