const { Readable } = require('stream');

/**
 * Google Drive vía cuenta de servicio. La carpeta raíz (GOOGLE_DRIVE_ROOT_FOLDER_ID)
 * se comparte con el correo de la cuenta de servicio como editor. El cliente
 * nunca ve credenciales ni el id de la raíz.
 */
const createDriveStorage = ({ credentialsFile, rootFolderId }) => {
  let client;
  const drive = () => {
    if (!client) {
      const { drive: buildDrive, auth } = require('@googleapis/drive');  
      const googleAuth = new auth.GoogleAuth({
        keyFile: credentialsFile || undefined,
        scopes: ['https://www.googleapis.com/auth/drive'],
      });
      client = buildDrive({ version: 'v3', auth: googleAuth });
    }
    return client;
  };

  const common = { supportsAllDrives: true };

  return {
    name: 'drive',

    async createFolder({ name, parentExternalId }) {
      const res = await drive().files.create({
        ...common,
        requestBody: {
          name,
          mimeType: 'application/vnd.google-apps.folder',
          parents: [parentExternalId || rootFolderId],
        },
        fields: 'id',
      });
      return res.data.id;
    },

    async upload({ buffer, name, mimeType, parentExternalId }) {
      const res = await drive().files.create({
        ...common,
        requestBody: { name, parents: [parentExternalId || rootFolderId] },
        media: { mimeType, body: Readable.from(buffer) },
        fields: 'id',
      });
      return res.data.id;
    },

    async download(externalId) {
      const res = await drive().files.get({ ...common, fileId: externalId, alt: 'media' }, { responseType: 'stream' });
      return res.data;
    },

    async rename(externalId, name) {
      await drive().files.update({ ...common, fileId: externalId, requestBody: { name } });
    },

    async move(externalId, { from, to }) {
      await drive().files.update({
        ...common,
        fileId: externalId,
        addParents: to || rootFolderId,
        removeParents: from || rootFolderId,
      });
    },

    /** En Drive borrar una carpeta elimina todo su contenido. */
    async remove(externalId) {
      await drive().files.delete({ ...common, fileId: externalId });
    },
  };
};

module.exports = { createDriveStorage };
