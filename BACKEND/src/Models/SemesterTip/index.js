const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

/** Tip o recurso general de un semestre del pensum (academico.tips_semestre). */
const SemesterTip = sequelize.define(
  'SemesterTip',
  {
    id: id(),
    curriculumId: { type: DataTypes.INTEGER, allowNull: false, field: 'pensum_id' },
    semester: { type: DataTypes.SMALLINT, allowNull: false, field: 'semestre' },
    type: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'tip', field: 'tipo' },
    title: { type: DataTypes.STRING(160), allowNull: false, field: 'titulo' },
    url: { type: DataTypes.TEXT, allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '', field: 'descripcion' },
    order: { type: DataTypes.SMALLINT, allowNull: false, defaultValue: 0, field: 'orden' },
    ...audit(),
  },
  { schema: 'academico', tableName: 'tips_semestre' }
);

SemesterTip.associate = (models) => {
  SemesterTip.belongsTo(models.Curriculum, { as: 'curriculum', foreignKey: 'curriculumId' });
};

module.exports = SemesterTip;
