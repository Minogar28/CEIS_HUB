const config = require('../../Config');
const { createLocalStorage } = require('./localStorage');
const { createDriveStorage } = require('./driveStorage');

/** Driver de almacenamiento elegido por STORAGE_DRIVER (local | drive). Misma interfaz en ambos. */
const storage =
  config.storage.driver === 'drive'
    ? createDriveStorage({
        credentialsFile: config.storage.googleCredentials,
        rootFolderId: config.storage.driveRootFolderId,
      })
    : createLocalStorage({ baseDir: config.storage.localDir });

module.exports = storage;
