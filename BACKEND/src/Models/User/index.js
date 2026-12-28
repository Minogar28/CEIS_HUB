const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

const User = sequelize.define(
  'User',
  {
    id: id(),
    username: { type: DataTypes.STRING(100), allowNull: false, field: 'nombre_usuario' },
    email: { type: DataTypes.STRING(255), allowNull: false },
    passwordHash: { type: DataTypes.TEXT, allowNull: false, field: 'password_hash' },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'activo' },
    lastLoginAt: { type: DataTypes.DATE, field: 'ultimo_acceso' },
    firstName: { type: DataTypes.STRING(100), allowNull: false, defaultValue: '', field: 'nombres' },
    lastName: { type: DataTypes.STRING(100), allowNull: false, defaultValue: '', field: 'apellidos' },
    documentType: { type: DataTypes.STRING(20), allowNull: false, defaultValue: '', field: 'tipo_identificacion' },
    documentNumber: { type: DataTypes.STRING(20), allowNull: false, defaultValue: '', field: 'numero_identificacion' },
    birthDate: { type: DataTypes.DATEONLY, field: 'fecha_nacimiento' },
    phone: { type: DataTypes.STRING(20), allowNull: false, defaultValue: '', field: 'telefono' },
    studentCode: { type: DataTypes.STRING(20), field: 'codigo_estudiante' },
    semester: { type: DataTypes.SMALLINT, field: 'semestre' },
    /** 'day' (diurna) o 'night' (nocturna); nula si no se conoce. */
    shift: { type: DataTypes.STRING(10), field: 'jornada' },
    avatarUrl: { type: DataTypes.STRING(500), field: 'avatar_url' },
    /** Cuenta creada con una clave conocida (código estudiantil): debe cambiarla al entrar. */
    mustChangePassword: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'debe_cambiar_clave' },
    /** Falso solo en el auto-registro hasta abrir el enlace del correo: mientras tanto no puede entrar. */
    emailVerified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'correo_verificado' },
    deletedAt: { type: DataTypes.DATE, field: 'fecha_eliminacion' },
    ...audit(),
  },
  {
    schema: 'seguridad',
    tableName: 'usuarios',
    paranoid: true,
    // Nunca sale de un find sin pedirlo explícitamente (scope 'withPassword')
    defaultScope: { attributes: { exclude: ['passwordHash'] } },
    scopes: { withPassword: { attributes: { include: ['passwordHash'] } } },
  }
);

User.associate = (models) => {
  User.belongsToMany(models.Role, { as: 'roles', through: models.UserRole, foreignKey: 'userId', otherKey: 'roleId' });
  User.hasOne(models.SeedbedTutor, { as: 'tutorship', foreignKey: 'userId' });
};

module.exports = User;
