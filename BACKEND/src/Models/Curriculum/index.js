const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

/** Versión del plan de estudios (academico.pensums). */
const Curriculum = sequelize.define(
  'Curriculum',
  {
    id: id(),
    name: { type: DataTypes.STRING(120), allowNull: false, field: 'nombre' },
    code: { type: DataTypes.STRING(40), allowNull: false, field: 'codigo' },
    /** Año de creación del pensum. */
    year: { type: DataTypes.INTEGER, allowNull: false, field: 'anio' },
    /** Jornada: 'day' (diurna) o 'night' (nocturna). */
    shift: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'day', field: 'jornada' },
    description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '', field: 'descripcion' },
    isCurrent: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'vigente' },
    ...audit(),
  },
  { schema: 'academico', tableName: 'pensums' }
);

Curriculum.associate = (models) => {
  Curriculum.hasMany(models.CurriculumSubject, { as: 'subjects', foreignKey: 'curriculumId' });
  Curriculum.hasMany(models.SemesterTip, { as: 'semesterTips', foreignKey: 'curriculumId' });
};

module.exports = Curriculum;
