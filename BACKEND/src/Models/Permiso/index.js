const { DataTypes } = require('sequelize');
const sequelize = require('../../Database/postgres/sequelize');

const Permiso = sequelize.define('Permiso', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  codigo: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  descripcion: {
    type: DataTypes.TEXT,
  },
  modulo: {
    type: DataTypes.STRING(50),
  },
  activo: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
  id_empresa: {
    type: DataTypes.INTEGER,
  },
  usuario_creacion: {
    type: DataTypes.INTEGER,
  },
  usuario_actualizacion: {
    type: DataTypes.INTEGER,
  },
}, {
  schema: 'seguridad',
  tableName: 'permisos',
  indexes: [
    { fields: ['id_empresa'] },
    { fields: ['codigo'] },
  ],
});

Permiso.associate = (models) => {
  Permiso.belongsToMany(models.Rol, {
    as: 'roles',
    through: models.RolPermiso,
    foreignKey: 'permiso_id',
    otherKey: 'rol_id',
  });
};

module.exports = Permiso;
