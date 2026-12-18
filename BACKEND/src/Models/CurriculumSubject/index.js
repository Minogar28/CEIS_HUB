const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

/** Asignatura de un pensum (academico.asignaturas). */
const CurriculumSubject = sequelize.define(
  'CurriculumSubject',
  {
    id: id(),
    curriculumId: { type: DataTypes.INTEGER, allowNull: false, field: 'pensum_id' },
    code: { type: DataTypes.STRING(20), allowNull: false, field: 'codigo' },
    name: { type: DataTypes.STRING(160), allowNull: false, field: 'nombre' },
    semester: { type: DataTypes.SMALLINT, allowNull: false, field: 'semestre' },
    credits: { type: DataTypes.SMALLINT, allowNull: false, field: 'creditos' },
    area: { type: DataTypes.STRING(20), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '', field: 'descripcion' },
    isElective: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'es_electiva' },
    syllabusSummary: { type: DataTypes.ARRAY(DataTypes.TEXT), allowNull: false, defaultValue: [], field: 'temas' },
    prerequisites: { type: DataTypes.ARRAY(DataTypes.TEXT), allowNull: false, defaultValue: [], field: 'prerrequisitos' },
    ...audit(),
  },
  { schema: 'academico', tableName: 'asignaturas' }
);

CurriculumSubject.associate = (models) => {
  CurriculumSubject.belongsTo(models.Curriculum, { as: 'curriculum', foreignKey: 'curriculumId' });
  CurriculumSubject.hasMany(models.StudyResource, { as: 'resources', foreignKey: 'subjectId' });
};

module.exports = CurriculumSubject;
