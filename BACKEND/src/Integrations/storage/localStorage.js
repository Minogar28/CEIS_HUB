const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

/**
 * Almacenamiento en disco para desarrollo y pruebas. Las carpetas son solo
 * metadatos (la jerarquía vive en documental.documentos); los archivos se guardan
 * con un nombre aleatorio, nunca con el nombre que envía el cliente.
 */
const createLocalStorage = ({ baseDir }) => {
  const filePath = (externalId) => {
    if (!/^local-file-[a-f0-9-]{36}$/.test(externalId)) throw new Error('Identificador de almacenamiento inválido');
    return path.join(baseDir, externalId);
  };

  return {
    name: 'local',

    async createFolder() {
      return `local-folder-${crypto.randomUUID()}`;
    },

    async upload({ buffer }) {
      await fsp.mkdir(baseDir, { recursive: true });
      const externalId = `local-file-${crypto.randomUUID()}`;
      await fsp.writeFile(filePath(externalId), buffer, { flag: 'wx' });
      return externalId;
    },

    async download(externalId) {
      const target = filePath(externalId);
      await fsp.access(target);
      return fs.createReadStream(target);
    },

    async rename() {},
    async move() {},

    async remove(externalId) {
      if (externalId.startsWith('local-folder-')) return;
      await fsp.rm(filePath(externalId), { force: true });
    },
  };
};

module.exports = { createLocalStorage };
