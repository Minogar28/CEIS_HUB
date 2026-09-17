const { DataTypes } = require('sequelize');
const sequelize = require('../../Database/postgres/sequelize');

const Modulo = sequelize.define('Modulo', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre_modulo: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  parent_id: {
    type: DataTypes.INTEGER,
    references: {
      model: 'modulos',
      key: 'id',
    },
  },
  estado: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
  tipo: {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: {
      isIn: [['item', 'parent']],
    },
  },
  ruta: {
    type: DataTypes.STRING(255),
  },
  icono: {
    type: DataTypes.STRING(50),
  },
  orden: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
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
  tableName: 'modulos',
  indexes: [
    { fields: ['id_empresa'] },
    { fields: ['parent_id'] },
  ],
});

Modulo.associate = (models) => {
  Modulo.belongsTo(models.Modulo, { foreignKey: 'parent_id', as: 'parent' });
  Modulo.hasMany(models.Modulo, { foreignKey: 'parent_id', as: 'hijos' });
  Modulo.belongsToMany(models.Rol, {
    through: models.RolModulo,
    foreignKey: 'modulo_id',
    otherKey: 'rol_id',
  });
};

module.exports = Modulo;
