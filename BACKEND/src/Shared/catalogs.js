/**
 * Catálogos editables y dónde se usa cada uno: tabla y columna que guardan su valor. Las áreas
 * se guardan por clave; lo demás, por nombre (así estaban los registros antes del catálogo).
 * FRONTEND/src/types/catalogs.types.ts (CATALOG_TYPES) repite los tipos; lo comprueba su contract.test.
 */
const CATALOG_USAGE = Object.freeze({
  research_lines: { table: 'semilleros.semilleros', column: 'linea_investigacion', by: 'name' },
  curriculum_areas: { table: 'academico.asignaturas', column: 'area', by: 'key' },
  news_categories: { table: 'contenido.noticias', column: 'categoria', by: 'name' },
  event_types: { table: 'contenido.eventos', column: 'tipo', by: 'name' },
  document_categories: { table: 'documental.documentos', column: 'categoria', by: 'name' },
});

module.exports = { CATALOG_USAGE, CATALOG_TYPES: Object.keys(CATALOG_USAGE) };
