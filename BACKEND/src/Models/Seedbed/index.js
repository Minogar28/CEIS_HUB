const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

const Seedbed = sequelize.define(
  'Seedbed',
  {
    id: id(),
    name: { type: DataTypes.STRING(200), allowNull: false, field: 'nombre' },
    acronym: { type: DataTypes.STRING(30), allowNull: false, field: 'sigla' },
    slug: { type: DataTypes.STRING(60), allowNull: false },
    researchLine: { type: DataTypes.STRING(80), allowNull: false, field: 'linea_investigacion' },
    description: { type: DataTypes.STRING(220), allowNull: false, field: 'descripcion' },
    fullDescription: { type: DataTypes.TEXT, allowNull: false, defaultValue: '', field: 'descripcion_completa' },
    /** Docentes a cargo por nombre, mientras no tengan cuenta de tutor. */
    teachers: { type: DataTypes.ARRAY(DataTypes.TEXT), allowNull: false, defaultValue: [], field: 'docentes' },
    leaderName: { type: DataTypes.STRING(120), allowNull: false, field: 'lider_nombre' },
    leaderStudentCode: { type: DataTypes.STRING(20), allowNull: false, field: 'lider_codigo' },
    leaderEmail: { type: DataTypes.STRING(255), allowNull: false, field: 'lider_email' },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'en_formacion', field: 'estado' },
    foundedAt: { type: DataTypes.DATEONLY, field: 'fecha_fundacion' },
    capacity: { type: DataTypes.INTEGER, field: 'cupos' },
    meetingSchedule: { type: DataTypes.STRING(200), allowNull: false, defaultValue: '', field: 'horario_reunion' },
    meetingPlace: { type: DataTypes.STRING(200), allowNull: false, defaultValue: '', field: 'lugar_reunion' },
    contactEmail: { type: DataTypes.STRING(255), allowNull: false, field: 'email_contacto' },
    socialLinks: { type: DataTypes.JSONB, allowNull: false, defaultValue: {}, field: 'redes_sociales' },
    logoUrl: { type: DataTypes.TEXT, field: 'logo_url' },
    tags: { type: DataTypes.ARRAY(DataTypes.TEXT), allowNull: false, defaultValue: [], field: 'etiquetas' },
    ...audit(),
  },
  { schema: 'semilleros', tableName: 'semilleros' }
);

Seedbed.associate = (models) => {
  Seedbed.hasMany(models.SeedbedTutor, { as: 'tutors', foreignKey: 'seedbedId' });
  Seedbed.hasMany(models.SeedbedMember, { as: 'members', foreignKey: 'seedbedId' });
  Seedbed.hasMany(models.SeedbedProject, { as: 'projects', foreignKey: 'seedbedId' });
  Seedbed.hasMany(models.SeedbedApplication, { as: 'applications', foreignKey: 'seedbedId' });
};

module.exports = Seedbed;
