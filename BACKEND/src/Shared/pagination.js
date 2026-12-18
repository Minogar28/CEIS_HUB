const { Op, where, fn, col } = require('sequelize');

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

/**
 * Normaliza los query params estándar de un listado.
 * `sortable` es una allow-list { campoApi: atributoModelo } — nunca se ordena por
 * un nombre de columna recibido sin validar.
 */
const parseListParams = (query = {}, { sortable = {}, defaultSort } = {}) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number.parseInt(query.limit, 10) || DEFAULT_LIMIT));
  const search = typeof query.search === 'string' ? query.search.trim() : '';
  const sortDir = String(query.sortDir).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  const sortAttr = sortable[query.sortBy] || defaultSort;

  return {
    page,
    limit,
    offset: (page - 1) * limit,
    search,
    order: sortAttr ? [[sortAttr, sortDir]] : [],
  };
};

/**
 * Condición de búsqueda parcial, insensible a mayúsculas y tildes, sobre varias
 * columnas físicas. Requiere la extensión `unaccent` (la crea la migración base).
 */
const searchCondition = (search, columns) => {
  if (!search) return undefined;
  const pattern = `%${search.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  return {
    [Op.or]: columns.map((column) =>
      where(fn('unaccent', col(column)), { [Op.iLike]: fn('unaccent', pattern) })
    ),
  };
};

/** Arma la respuesta paginada que consume el frontend. */
const toPaginated = ({ rows, count }, { page, limit }, mapRow = (r) => r) => ({
  data: rows.map(mapRow),
  page,
  limit,
  total: count,
  totalPages: Math.max(1, Math.ceil(count / limit)),
});

/** `all`, vacío o ausente = sin filtrar. */
const isFilterSet = (value) => value !== undefined && value !== null && value !== '' && value !== 'all';

module.exports = { parseListParams, searchCondition, toPaginated, isFilterSet, DEFAULT_LIMIT, MAX_LIMIT };
