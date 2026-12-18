const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

const SemesterRepresentative = sequelize.define(
  'SemesterRepresentative',
  {
    id: id(),
    periodId: { type: DataTypes.INTEGER, allowNull: false, field: 'periodo_id' },
    semester: { type: DataTypes.SMALLINT, allowNull: false, field: 'semestre' },
    /** day = diurna, night = nocturna */
    shift: { type: DataTypes.STRING(10), allowNull: false, field: 'jornada' },
    name: { type: DataTypes.STRING(120), allowNull: false, field: 'nombre' },
    email: { type: DataTypes.STRING(255) },
    studentCode: { type: DataTypes.STRING(20), field: 'codigo_estudiante' },
    userId: { type: DataTypes.INTEGER, field: 'usuario_id' },
    photoUrl: { type: DataTypes.TEXT, field: 'foto_url' },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'activo' },
    ...audit(),
  },
  { schema: 'institucional', tableName: 'representantes_semestre' }
);

module.exports = SemesterRepresentative;
