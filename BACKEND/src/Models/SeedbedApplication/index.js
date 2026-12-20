const sequelize = require('../../Database/postgres/sequelize');
const { id, timestamps, DataTypes } = require('../attributes');

const SeedbedApplication = sequelize.define(
  'SeedbedApplication',
  {
    id: id(),
    seedbedId: { type: DataTypes.INTEGER, allowNull: false, field: 'semillero_id' },
    applicantName: { type: DataTypes.STRING(120), allowNull: false, field: 'nombre_postulante' },
    applicantEmail: { type: DataTypes.STRING(255), allowNull: false, field: 'email_postulante' },
    studentCode: { type: DataTypes.STRING(20), allowNull: false, field: 'codigo_estudiante' },
    semester: { type: DataTypes.SMALLINT, allowNull: false, field: 'semestre' },
    shift: { type: DataTypes.STRING(10), field: 'jornada' },
    motivation: { type: DataTypes.TEXT, allowNull: false, field: 'motivacion' },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'pendiente', field: 'estado' },
    reviewNote: { type: DataTypes.TEXT, field: 'nota_revision' },
    reviewedAt: { type: DataTypes.DATE, field: 'fecha_revision' },
    reviewedBy: { type: DataTypes.INTEGER, field: 'revisado_por' },
    companyId: { type: DataTypes.INTEGER, field: 'id_empresa' },
    ...timestamps(),
  },
  { schema: 'semilleros', tableName: 'postulaciones' }
);

SeedbedApplication.associate = (models) => {
  SeedbedApplication.belongsTo(models.Seedbed, { as: 'seedbed', foreignKey: 'seedbedId' });
};

module.exports = SeedbedApplication;
