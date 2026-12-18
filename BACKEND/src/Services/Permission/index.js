const permissionRepository = require('../../Repositories/Permission');

/** Catálogo de permisos activos agrupado por módulo (para la matriz de roles). */
const list = async () =>
  (await permissionRepository.findAllActive()).map((p) => ({
    key: p.key,
    name: p.name,
    module: p.module,
    description: p.description || '',
  }));

module.exports = { list };
