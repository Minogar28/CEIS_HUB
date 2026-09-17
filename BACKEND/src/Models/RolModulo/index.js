const { DataTypes } = require('sequelize');
const sequelize = require('../../Database/postgres/sequelize');

const RolModulo = sequelize.define('RolModulo', {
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
  modulo_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'modulos',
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
  tableName: 'rol_modulo',
  indexes: [
    { fields: ['id_empresa'] },
    { fields: ['rol_id'] },
    { fields: ['modulo_id'] },
  ],
});

RolModulo.associate = (models) => {
  RolModulo.belongsTo(models.Rol, { foreignKey: 'rol_id' });
  RolModulo.belongsTo(models.Modulo, { foreignKey: 'modulo_id' });
};

module.exports = RolModulo;
