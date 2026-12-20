const sequelize = require('../../Database/postgres/sequelize');
const { id, timestamps, DataTypes } = require('../attributes');

const SeedbedMember = sequelize.define(
  'SeedbedMember',
  {
    id: id(),
    seedbedId: { type: DataTypes.INTEGER, allowNull: false, field: 'semillero_id' },
    userId: { type: DataTypes.INTEGER, field: 'usuario_id' },
    name: { type: DataTypes.STRING(120), allowNull: false, field: 'nombre' },
    studentCode: { type: DataTypes.STRING(20), allowNull: false, field: 'codigo_estudiante' },
    semester: { type: DataTypes.SMALLINT, allowNull: false, field: 'semestre' },
    shift: { type: DataTypes.STRING(10), field: 'jornada' },
    email: { type: DataTypes.STRING(255), allowNull: false },
    role: { type: DataTypes.STRING(60), allowNull: false, defaultValue: 'Investigador', field: 'rol' },
    joinedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'fecha_ingreso' },
    ...timestamps(),
  },
  { schema: 'semilleros', tableName: 'integrantes' }
);

module.exports = SeedbedMember;
