const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

/** Fotos y adjuntos públicos del contenido (contenido.archivos). */
const MediaFile = sequelize.define(
  'MediaFile',
  {
    id: id(),
    externalId: { type: DataTypes.STRING(200), allowNull: false, field: 'id_externo' },
    name: { type: DataTypes.STRING(255), allowNull: false, field: 'nombre' },
    mimeType: { type: DataTypes.STRING(150), allowNull: false, field: 'mime_type' },
    size: { type: DataTypes.BIGINT, allowNull: false, field: 'tamano_bytes' },
    usage: { type: DataTypes.STRING(10), allowNull: false, field: 'uso' },
    entity: { type: DataTypes.STRING(20), field: 'entidad' },
    entityId: { type: DataTypes.INTEGER, field: 'entidad_id' },
    ...audit(),
  },
  { schema: 'contenido', tableName: 'archivos' }
);

module.exports = MediaFile;
