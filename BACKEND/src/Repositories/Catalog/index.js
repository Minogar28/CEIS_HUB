const sequelize = require('../../Database/postgres/sequelize');
const { Catalog } = require('../../Models');

const { CATALOG_USAGE: USAGE } = require('../../Shared/catalogs');

const ORDER = [['order', 'ASC'], ['name', 'ASC']];

const findByType = (type, companyId, options = {}) => Catalog.findAll({ where: { type, companyId }, order: ORDER, ...options });
const findAll = (companyId, options = {}) => Catalog.findAll({ where: { companyId }, order: [['type', 'ASC'], ...ORDER], ...options });
const findById = (id, companyId, options = {}) => Catalog.findOne({ where: { id, companyId }, ...options });
const create = (data, options) => Catalog.create(data, options);
const update = (entry, data, options) => entry.update(data, options);
const destroy = (entry, options) => entry.destroy(options);
const maxOrder = async (type, companyId, options = {}) => (await Catalog.max('order', { where: { type, companyId }, ...options })) || 0;

/** Cuántos registros usan cada valor del catálogo: { valor: n }. */
const usageCounts = async (type, companyId, options = {}) => {
  const { table, column } = USAGE[type];
  const [rows] = await sequelize.query(
    `SELECT ${column} AS value, count(*)::int AS total FROM ${table}
      WHERE COALESCE(id_empresa, 0) = COALESCE(:companyId, 0) AND coalesce(${column}, '') <> '' GROUP BY ${column}`,
    { replacements: { companyId }, ...options }
  );
  return Object.fromEntries(rows.map((r) => [r.value, r.total]));
};

/** Al renombrar una entrada, los registros que la usan pasan al valor nuevo. */
const renameUsage = (type, from, to, companyId, options = {}) => {
  const { table, column } = USAGE[type];
  return sequelize.query(
    `UPDATE ${table} SET ${column} = :to WHERE ${column} = :from AND COALESCE(id_empresa, 0) = COALESCE(:companyId, 0)`,
    { replacements: { from, to, companyId }, ...options }
  );
};

module.exports = { USAGE, findByType, findAll, findById, create, update, destroy, maxOrder, usageCounts, renameUsage };
