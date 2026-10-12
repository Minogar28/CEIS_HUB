const { DataTypes } = require('sequelize');
const sequelize = require('../../Database/postgres/sequelize');

const Rol = sequelize.define('Rol', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  descripcion: {
    type: DataTypes.TEXT,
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
  tableName: 'roles',
  indexes: [
    { fields: ['id_empresa'] },
  ],
});

Rol.associate = (models) => {
  Rol.belongsToMany(models.Usuario, {
    as: 'usuarios',
    through: models.UsuarioRol,
    foreignKey: 'rol_id',
    otherKey: 'usuario_id',
  });
  Rol.belongsToMany(models.Permiso, {
    as: 'permisos',
    through: models.RolPermiso,
    foreignKey: 'rol_id',
    otherKey: 'permiso_id',
  });
  Rol.belongsToMany(models.Modulo, {
    as: 'modulos',
    through: models.RolModulo,
    foreignKey: 'rol_id',
    otherKey: 'modulo_id',
  });
};

module.exports = Rol;
