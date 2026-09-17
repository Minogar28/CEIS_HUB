const { DataTypes } = require('sequelize');
const sequelize = require('../../Database/postgres/sequelize');

const RolPermiso = sequelize.define('RolPermiso', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  rol_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'roles',
      key: 'id',
    },
  },
  permiso_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'permisos',
      key: 'id',
    },
  },
  fecha_asignacion: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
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
  tableName: 'rol_permiso',
  indexes: [
    { fields: ['id_empresa'] },
    { fields: ['rol_id'] },
    { fields: ['permiso_id'] },
  ],
});

RolPermiso.associate = (models) => {
  RolPermiso.belongsTo(models.Rol, { foreignKey: 'rol_id' });
  RolPermiso.belongsTo(models.Permiso, { foreignKey: 'permiso_id' });
};

module.exports = RolPermiso;
