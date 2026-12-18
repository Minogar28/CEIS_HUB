const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

const UserRole = sequelize.define(
  'UserRole',
  {
    id: id(),
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'usuario_id' },
    roleId: { type: DataTypes.INTEGER, allowNull: false, field: 'rol_id' },
    assignedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'fecha_asignacion' },
    assignedBy: { type: DataTypes.INTEGER, field: 'asignado_por' },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'estado_activo' },
    ...audit(),
  },
  { schema: 'seguridad', tableName: 'usuario_rol' }
);

module.exports = UserRole;
