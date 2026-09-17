const { DataTypes } = require('sequelize');
const sequelize = require('../../Database/postgres/sequelize');

const UsuarioRol = sequelize.define('UsuarioRol', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'usuarios',
      key: 'id',
    },
  },
  rol_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'roles',
      key: 'id',
    },
  },
  fecha_asignacion: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  asignado_por: {
    type: DataTypes.INTEGER,
  },
  id_empresa: {
    type: DataTypes.INTEGER,
  },
  estado_activo: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
  usuario_creacion: {
    type: DataTypes.INTEGER,
  },
  usuario_actualizacion: {
    type: DataTypes.INTEGER,
  },
}, {
  schema: 'seguridad',
  tableName: 'usuario_rol',
  indexes: [
    { fields: ['id_empresa'] },
    { fields: ['usuario_id'] },
    { fields: ['rol_id'] },
  ],
});

UsuarioRol.associate = (models) => {
  UsuarioRol.belongsTo(models.Usuario, { foreignKey: 'usuario_id' });
  UsuarioRol.belongsTo(models.Rol, { foreignKey: 'rol_id' });
};

module.exports = UsuarioRol;
