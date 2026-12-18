const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

const Role = sequelize.define(
  'Role',
  {
    id: id(),
    name: { type: DataTypes.STRING(80), allowNull: false, field: 'nombre' },
    slug: { type: DataTypes.STRING(60), allowNull: false },
    description: { type: DataTypes.TEXT, field: 'descripcion' },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'activo' },
    isSystem: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_system' },
    ...audit(),
  },
  { schema: 'seguridad', tableName: 'roles' }
);

Role.associate = (models) => {
  Role.belongsToMany(models.User, { as: 'users', through: models.UserRole, foreignKey: 'roleId', otherKey: 'userId' });
  Role.belongsToMany(models.Permission, {
    as: 'permissions',
    through: models.RolePermission,
    foreignKey: 'roleId',
    otherKey: 'permissionId',
  });
};

module.exports = Role;
