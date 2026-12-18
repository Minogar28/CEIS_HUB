const sequelize = require('../../Database/postgres/sequelize');
const { id, timestamps, DataTypes } = require('../attributes');

const SeedbedProject = sequelize.define(
  'SeedbedProject',
  {
    id: id(),
    seedbedId: { type: DataTypes.INTEGER, allowNull: false, field: 'semillero_id' },
    title: { type: DataTypes.STRING(200), allowNull: false, field: 'titulo' },
    description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '', field: 'descripcion' },
    year: { type: DataTypes.SMALLINT, allowNull: false, field: 'anio' },
    status: { type: DataTypes.STRING(20), allowNull: false, field: 'estado' },
    ...timestamps(),
  },
  { schema: 'semilleros', tableName: 'proyectos' }
);

module.exports = SeedbedProject;
