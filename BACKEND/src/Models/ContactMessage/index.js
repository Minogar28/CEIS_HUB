const sequelize = require('../../Database/postgres/sequelize');
const { id, timestamps, DataTypes } = require('../attributes');

const ContactMessage = sequelize.define(
  'ContactMessage',
  {
    id: id(),
    name: { type: DataTypes.STRING(120), allowNull: false, field: 'nombre' },
    email: { type: DataTypes.STRING(255), allowNull: false },
    subject: { type: DataTypes.STRING(160), allowNull: false, field: 'asunto' },
    message: { type: DataTypes.TEXT, allowNull: false, field: 'mensaje' },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'nuevo', field: 'estado' },
    companyId: { type: DataTypes.INTEGER, field: 'id_empresa' },
    ...timestamps(),
  },
  { schema: 'contenido', tableName: 'mensajes_contacto' }
);

module.exports = ContactMessage;
