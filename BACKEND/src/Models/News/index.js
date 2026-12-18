const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

const News = sequelize.define(
  'News',
  {
    id: id(),
    title: { type: DataTypes.STRING(200), allowNull: false, field: 'titulo' },
    slug: { type: DataTypes.STRING(220), allowNull: false },
    category: { type: DataTypes.STRING(40), allowNull: false, field: 'categoria' },
    publishedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'fecha_publicacion' },
    authorName: { type: DataTypes.STRING(120), allowNull: false, field: 'autor_nombre' },
    authorRole: { type: DataTypes.STRING(120), allowNull: false, defaultValue: '', field: 'autor_cargo' },
    authorAvatarUrl: { type: DataTypes.TEXT, field: 'autor_avatar_url' },
    readTime: { type: DataTypes.STRING(20), allowNull: false, defaultValue: '', field: 'tiempo_lectura' },
    excerpt: { type: DataTypes.STRING(400), allowNull: false, field: 'resumen' },
    content: { type: DataTypes.TEXT, allowNull: false, field: 'contenido' },
    imageUrl: { type: DataTypes.TEXT, field: 'imagen_url' },
    isFeatured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'destacada' },
    tags: { type: DataTypes.ARRAY(DataTypes.TEXT), allowNull: false, defaultValue: [], field: 'etiquetas' },
    links: { type: DataTypes.JSONB, allowNull: false, defaultValue: [], field: 'enlaces' },
    ...audit(),
  },
  { schema: 'contenido', tableName: 'noticias' }
);

module.exports = News;
