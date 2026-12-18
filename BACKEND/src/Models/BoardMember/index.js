const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

const BoardMember = sequelize.define(
  'BoardMember',
  {
    id: id(),
    name: { type: DataTypes.STRING(120), allowNull: false, field: 'nombre' },
    role: { type: DataTypes.STRING(120), allowNull: false, field: 'cargo' },
    semester: { type: DataTypes.SMALLINT, allowNull: false, field: 'semestre' },
    email: { type: DataTypes.STRING(255), allowNull: false },
    studentCode: { type: DataTypes.STRING(20), field: 'codigo_estudiante' },
    userId: { type: DataTypes.INTEGER, field: 'usuario_id' },
    bio: { type: DataTypes.TEXT, allowNull: false, defaultValue: '', field: 'biografia' },
    avatarUrl: { type: DataTypes.TEXT, field: 'avatar_url' },
    githubUrl: { type: DataTypes.TEXT, field: 'github_url' },
    linkedinUrl: { type: DataTypes.TEXT, field: 'linkedin_url' },
    isExecutive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'es_ejecutivo' },
    order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'orden' },
    periodId: { type: DataTypes.INTEGER, allowNull: false, field: 'periodo_id' },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'activo' },
    ...audit(),
  },
  { schema: 'institucional', tableName: 'integrantes_mesa' }
);

module.exports = BoardMember;
