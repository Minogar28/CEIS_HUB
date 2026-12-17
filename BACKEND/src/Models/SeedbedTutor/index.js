const sequelize = require('../../Database/postgres/sequelize');
const { id, timestamps, DataTypes } = require('../attributes');

const SeedbedTutor = sequelize.define(
  'SeedbedTutor',
  {
    id: id(),
    seedbedId: { type: DataTypes.INTEGER, allowNull: false, field: 'semillero_id' },
    userId: { type: DataTypes.INTEGER, allowNull: false, field: 'usuario_id' },
    department: { type: DataTypes.STRING(200), field: 'departamento' },
    ...timestamps(),
  },
  { schema: 'semilleros', tableName: 'tutores' }
);

SeedbedTutor.associate = (models) => {
  SeedbedTutor.belongsTo(models.User, { as: 'user', foreignKey: 'userId' });
  SeedbedTutor.belongsTo(models.Seedbed, { as: 'seedbed', foreignKey: 'seedbedId' });
};

module.exports = SeedbedTutor;
