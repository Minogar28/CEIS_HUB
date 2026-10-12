const { DataTypes } = require('sequelize');
const sequelize = require('../../Database/postgres/sequelize');

const Usuario = sequelize.define('Usuario', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre_usuario: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  password_hash: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  activo: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
  ultimo_acceso: {
    type: DataTypes.DATE,
  },
  id_empresa: {
    type: DataTypes.INTEGER,
  },
  nombres: {
    type: DataTypes.STRING(100),
    allowNull: false,
    defaultValue: '',
  },
  apellidos: {
    type: DataTypes.STRING(100),
    allowNull: false,
    defaultValue: '',
  },
  tipo_identificacion: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: '',
  },
  numero_identificacion: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: '',
  },
  fecha_nacimiento: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: '',
  },
  telefono: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: '',
  },
  usuario_callcenter: {
    type: DataTypes.STRING(150),
  },
  contrasena_callcenter: {
    type: DataTypes.TEXT,
  },
  password_callcenter: {
    type: DataTypes.STRING(255),
  },
  usuario_creacion: {
    type: DataTypes.INTEGER,
  },
  usuario_actualizacion: {
    type: DataTypes.INTEGER,
  },
}, {
  schema: 'seguridad',
  tableName: 'usuarios',
  indexes: [
    { fields: ['id_empresa'] },
    { fields: ['email'] },
  ],
});

Usuario.associate = (models) => {
  Usuario.belongsToMany(models.Rol, {
    as: 'roles',
    through: models.UsuarioRol,
    foreignKey: 'usuario_id',
    otherKey: 'rol_id',
  });
};

module.exports = Usuario;
