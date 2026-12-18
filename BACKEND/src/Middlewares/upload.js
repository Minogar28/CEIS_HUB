const multer = require('multer');
const config = require('../Config');

/** Un único archivo en memoria (`file`), con el límite de tamaño del contrato. */
const singleFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.storage.maxUploadBytes, files: 1, fields: 10 },
}).single('file');

module.exports = { singleFile };
