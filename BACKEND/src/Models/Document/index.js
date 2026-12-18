const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

const Document = sequelize.define(
  'Document',
  {
    id: id(),
    externalId: { type: DataTypes.STRING(200), allowNull: false, field: 'id_externo' },
    name: { type: DataTypes.STRING(255), allowNull: false, field: 'nombre' },
    kind: { type: DataTypes.STRING(10), allowNull: false, field: 'tipo' },
    mimeType: { type: DataTypes.STRING(150), field: 'mime_type' },
    size: { type: DataTypes.BIGINT, field: 'tamano_bytes' },
    category: { type: DataTypes.STRING(40), field: 'categoria' },
    description: { type: DataTypes.TEXT, field: 'descripcion' },
    parentId: { type: DataTypes.INTEGER, field: 'carpeta_padre_id' },
    isPublic: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'publico' },
    uploadedBy: { type: DataTypes.INTEGER, field: 'subido_por' },
    ...audit(),
  },
  { schema: 'documental', tableName: 'documentos' }
);

Document.associate = (models) => {
  Document.belongsTo(models.User, { as: 'owner', foreignKey: 'uploadedBy' });
  Document.belongsTo(Document, { as: 'parent', foreignKey: 'parentId' });
};

module.exports = Document;
