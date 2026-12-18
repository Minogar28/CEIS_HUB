const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

const Event = sequelize.define(
  'Event',
  {
    id: id(),
    title: { type: DataTypes.STRING(200), allowNull: false, field: 'titulo' },
    slug: { type: DataTypes.STRING(220), allowNull: false },
    type: { type: DataTypes.STRING(30), allowNull: false, field: 'tipo' },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'open', field: 'estado' },
    date: { type: DataTypes.DATEONLY, allowNull: false, field: 'fecha_inicio' },
    endDate: { type: DataTypes.DATEONLY, field: 'fecha_fin' },
    time: { type: DataTypes.STRING(60), allowNull: false, defaultValue: '', field: 'hora' },
    location: { type: DataTypes.STRING(200), allowNull: false, defaultValue: '', field: 'lugar' },
    isVirtual: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'es_virtual' },
    virtualLink: { type: DataTypes.TEXT, field: 'enlace_virtual' },
    description: { type: DataTypes.STRING(400), allowNull: false, field: 'descripcion' },
    fullDescription: { type: DataTypes.TEXT, allowNull: false, defaultValue: '', field: 'descripcion_completa' },
    imageUrl: { type: DataTypes.TEXT, field: 'imagen_url' },
    capacity: { type: DataTypes.INTEGER, field: 'cupos' },
    speaker: { type: DataTypes.JSONB, field: 'ponente' },
    requirements: { type: DataTypes.ARRAY(DataTypes.TEXT), allowNull: false, defaultValue: [], field: 'requisitos' },
    tags: { type: DataTypes.ARRAY(DataTypes.TEXT), allowNull: false, defaultValue: [], field: 'etiquetas' },
    ...audit(),
  },
  { schema: 'contenido', tableName: 'eventos' }
);

Event.associate = (models) => {
  Event.hasMany(models.EventRegistration, { as: 'registrations', foreignKey: 'eventId' });
};

module.exports = Event;
