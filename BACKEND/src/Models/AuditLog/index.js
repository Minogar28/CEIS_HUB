const sequelize = require('../../Database/postgres/sequelize');
const { DataTypes } = require('../attributes');

const AuditLog = sequelize.define(
  'AuditLog',
  {
    id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, field: 'usuario_id' },
    action: { type: DataTypes.STRING(80), allowNull: false, field: 'accion' },
    entity: { type: DataTypes.STRING(80), allowNull: false, field: 'entidad' },
    entityId: { type: DataTypes.STRING(80), field: 'entidad_id' },
    metadata: { type: DataTypes.JSONB, allowNull: false, defaultValue: {}, field: 'metadatos' },
    ip: { type: DataTypes.STRING(64) },
    companyId: { type: DataTypes.INTEGER, field: 'id_empresa' },
    createdAt: { type: DataTypes.DATE, field: 'fecha_creacion' },
  },
  { schema: 'auditoria', tableName: 'registros', updatedAt: false }
);

AuditLog.associate = (models) => {
  AuditLog.belongsTo(models.User, { as: 'user', foreignKey: 'userId' });
};

module.exports = AuditLog;
