const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

/** Recurso de apoyo de una asignatura del pensum (academico.recursos_estudio). */
const StudyResource = sequelize.define(
  'StudyResource',
  {
    id: id(),
    subjectId: { type: DataTypes.INTEGER, allowNull: false, field: 'asignatura_id' },
    type: { type: DataTypes.STRING(20), allowNull: false, field: 'tipo' },
    title: { type: DataTypes.STRING(160), allowNull: false, field: 'titulo' },
    url: { type: DataTypes.TEXT, allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '', field: 'descripcion' },
    order: { type: DataTypes.SMALLINT, allowNull: false, defaultValue: 0, field: 'orden' },
    ...audit(),
  },
  { schema: 'academico', tableName: 'recursos_estudio' }
);

StudyResource.associate = (models) => {
  StudyResource.belongsTo(models.CurriculumSubject, { as: 'subject', foreignKey: 'subjectId' });
};

module.exports = StudyResource;
