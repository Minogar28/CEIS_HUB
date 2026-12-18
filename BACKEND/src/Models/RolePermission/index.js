const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

const RolePermission = sequelize.define(
  'RolePermission',
  {
    id: id(),
    roleId: { type: DataTypes.INTEGER, allowNull: false, field: 'rol_id' },
    permissionId: { type: DataTypes.INTEGER, allowNull: false, field: 'permiso_id' },
    assignedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'fecha_asignacion' },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'estado_activo' },
    ...audit(),
  },
  { schema: 'seguridad', tableName: 'rol_permiso' }
);

module.exports = RolePermission;
