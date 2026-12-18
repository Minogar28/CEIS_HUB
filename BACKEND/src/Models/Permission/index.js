const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

const Permission = sequelize.define(
  'Permission',
  {
    id: id(),
    name: { type: DataTypes.STRING(150), allowNull: false, field: 'nombre' },
    key: { type: DataTypes.STRING(100), allowNull: false, field: 'codigo' },
    description: { type: DataTypes.TEXT, field: 'descripcion' },
    module: { type: DataTypes.STRING(50), field: 'modulo' },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'activo' },
    ...audit(),
  },
  { schema: 'seguridad', tableName: 'permisos' }
);

Permission.associate = (models) => {
  Permission.belongsToMany(models.Role, {
    as: 'roles',
    through: models.RolePermission,
    foreignKey: 'permissionId',
    otherKey: 'roleId',
  });
};

module.exports = Permission;
