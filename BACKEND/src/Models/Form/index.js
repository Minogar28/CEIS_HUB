const sequelize = require('../../Database/postgres/sequelize');
const { id, audit, DataTypes } = require('../attributes');

/** Formulario armado en el panel y publicado en Google Forms. */
const Form = sequelize.define(
  'Form',
  {
    id: id(),
    title: { type: DataTypes.STRING(200), allowNull: false, field: 'titulo' },
    description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '', field: 'descripcion' },
    questions: { type: DataTypes.JSONB, allowNull: false, defaultValue: [], field: 'preguntas' },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'borrador', field: 'estado' },
    showOnSite: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'visible_sitio' },
    googleFormId: { type: DataTypes.STRING(120), field: 'google_form_id' },
    responderUrl: { type: DataTypes.STRING(500), field: 'url_respuesta' },
    editUrl: { type: DataTypes.STRING(500), field: 'url_edicion' },
    responses: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'respuestas' },
    hasUnpublishedChanges: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'cambios_sin_publicar' },
    publishedAt: { type: DataTypes.DATE, field: 'publicado_en' },
    ...audit(),
  },
  { schema: 'contenido', tableName: 'formularios' }
);

module.exports = Form;
