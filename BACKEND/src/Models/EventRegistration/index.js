const sequelize = require('../../Database/postgres/sequelize');
const { id, DataTypes } = require('../attributes');

const EventRegistration = sequelize.define(
  'EventRegistration',
  {
    id: id(),
    eventId: { type: DataTypes.INTEGER, allowNull: false, field: 'evento_id' },
    name: { type: DataTypes.STRING(120), allowNull: false, field: 'nombre' },
    email: { type: DataTypes.STRING(255), allowNull: false },
    studentCode: { type: DataTypes.STRING(20), allowNull: false, field: 'codigo_estudiante' },
    semester: { type: DataTypes.SMALLINT, allowNull: false, field: 'semestre' },
    shift: { type: DataTypes.STRING(10), field: 'jornada' },
    createdAt: { type: DataTypes.DATE, field: 'fecha_creacion' },
  },
  { schema: 'contenido', tableName: 'inscripciones_evento', updatedAt: false }
);

module.exports = EventRegistration;
