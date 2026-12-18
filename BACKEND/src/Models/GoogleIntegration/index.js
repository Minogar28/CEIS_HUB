const sequelize = require('../../Database/postgres/sequelize');
const { DataTypes } = require('../attributes');

/** Cuenta de Google conectada por empresa. Los secretos se guardan cifrados (Shared/secretBox). */
const GoogleIntegration = sequelize.define(
  'GoogleIntegration',
  {
    companyId: { type: DataTypes.INTEGER, primaryKey: true, field: 'id_empresa' },
    clientId: { type: DataTypes.STRING(200), field: 'client_id' },
    clientSecretSealed: { type: DataTypes.TEXT, field: 'client_secret_cifrado' },
    refreshTokenSealed: { type: DataTypes.TEXT, field: 'refresh_token_cifrado' },
    accountEmail: { type: DataTypes.STRING(255), field: 'cuenta_correo' },
    scopes: { type: DataTypes.TEXT },
    rootFolderId: { type: DataTypes.STRING(120), field: 'carpeta_raiz_id' },
    documentsFolderId: { type: DataTypes.STRING(120), field: 'carpeta_documentos_id' },
    formsFolderId: { type: DataTypes.STRING(120), field: 'carpeta_formularios_id' },
    folders: { type: DataTypes.JSONB, allowNull: false, defaultValue: [], field: 'carpetas' },
    connectedAt: { type: DataTypes.DATE, field: 'conectada_en' },
    syncedAt: { type: DataTypes.DATE, field: 'sincronizada_en' },
    syncError: { type: DataTypes.STRING(500), field: 'error_sincronizacion' },
    updatedBy: { type: DataTypes.INTEGER, field: 'usuario_actualizacion' },
    createdAt: { type: DataTypes.DATE, field: 'fecha_creacion' },
    updatedAt: { type: DataTypes.DATE, field: 'fecha_actualizacion' },
  },
  { schema: 'institucional', tableName: 'integracion_google' }
);

module.exports = GoogleIntegration;
