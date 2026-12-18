/** URL de un archivo subido: `/api/files/<uuid>`. El grupo 1 es el identificador público. */
const FILE_URL = /^\/api\/files\/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/;

module.exports = { FILE_URL };
