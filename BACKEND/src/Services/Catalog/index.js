const config = require('../../Config');
const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const slugify = require('../../Shared/slugify');
const { normalize } = require('../../Shared/curriculum');
const repository = require('../../Repositories/Catalog');

const TYPES = Object.freeze(Object.keys(repository.USAGE));
const NOUN = Object.freeze({
  research_lines: 'línea de investigación',
  curriculum_areas: 'área',
  news_categories: 'categoría de noticias',
  event_types: 'tipo de evento',
  document_categories: 'categoría de documentos',
});

const companyOf = (actor) => (actor ? actor.companyId : config.companyId);
const storedValue = (type, entry) => (repository.USAGE[type].by === 'key' ? entry.key : entry.name);

const toDto = (entry, uses) => ({
  id: String(entry.id),
  type: entry.type,
  key: entry.key,
  name: entry.name,
  color: entry.color || null,
  order: entry.order,
  ...(uses !== undefined ? { uses } : {}),
});

/** Público: todos los catálogos agrupados por tipo, para formularios y filtros. */
const listAll = async (actor) => {
  const rows = await repository.findAll(companyOf(actor));
  const grouped = Object.fromEntries(TYPES.map((t) => [t, []]));
  rows.forEach((r) => grouped[r.type]?.push(toDto(r)));
  return grouped;
};

/** Panel: entradas de un tipo con cuántos registros usan cada una. */
const list = async (type, actor) => {
  const [rows, counts] = await Promise.all([repository.findByType(type, actor.companyId), repository.usageCounts(type, actor.companyId)]);
  return rows.map((r) => toDto(r, counts[storedValue(type, r)] || 0));
};

const assertUnique = (rows, { name, key }, exceptId) => {
  const clash = rows.find((r) => String(r.id) !== String(exceptId) && (normalize(r.name) === normalize(name) || r.key === key));
  if (clash) throw AppError.conflict(`Ya existe "${clash.name}".`, 'CATALOG_EXISTS', { name: 'Ya existe una entrada con ese nombre.' });
};

const create = async (type, { name, color }, actor) =>
  sequelize.transaction(async (transaction) => {
    const key = slugify(name).slice(0, 60);
    if (!key) throw AppError.validation({ name: 'Escribe un nombre con letras o números.' });
    assertUnique(await repository.findByType(type, actor.companyId, { transaction }), { name, key });
    const entry = await repository.create(
      { type, key, name, color: color || null, order: (await repository.maxOrder(type, actor.companyId, { transaction })) + 1, companyId: actor.companyId, createdBy: actor.id },
      { transaction }
    );
    await audit.log({ actor, action: 'catalogs.create', entity: 'catalogs', entityId: entry.id, metadata: { type, name }, transaction });
    return toDto(entry, 0);
  });

const getOrFail = async (type, id, actor, transaction) => {
  const entry = await repository.findById(id, actor.companyId, { transaction });
  if (!entry || entry.type !== type) throw AppError.notFound('La entrada no existe.');
  return entry;
};

/**
 * Renombrar cambia también los registros que la usan (las áreas se guardan por clave y la clave
 * no cambia, así que en ellas solo cambia el nombre visible).
 */
const update = async (type, id, { name, color, order }, actor) =>
  sequelize.transaction(async (transaction) => {
    const entry = await getOrFail(type, id, actor, transaction);
    const changes = {};
    if (name !== undefined && name !== entry.name) {
      assertUnique(await repository.findByType(type, actor.companyId, { transaction }), { name, key: null }, entry.id);
      if (repository.USAGE[type].by === 'name') await repository.renameUsage(type, entry.name, name, actor.companyId, { transaction });
      changes.name = name;
    }
    if (color !== undefined) changes.color = color || null;
    if (order !== undefined) changes.order = order;
    await repository.update(entry, { ...changes, updatedBy: actor.id }, { transaction });
    await audit.log({ actor, action: 'catalogs.update', entity: 'catalogs', entityId: entry.id, metadata: { type, name: entry.name }, transaction });
    const counts = await repository.usageCounts(type, actor.companyId, { transaction });
    return toDto(entry, counts[storedValue(type, entry)] || 0);
  });

/** No se borra una entrada en uso: dejaría registros con un valor que ya no existe. */
const remove = async (type, id, actor) =>
  sequelize.transaction(async (transaction) => {
    const entry = await getOrFail(type, id, actor, transaction);
    const uses = (await repository.usageCounts(type, actor.companyId, { transaction }))[storedValue(type, entry)] || 0;
    if (uses > 0) {
      throw AppError.conflict(
        `"${entry.name}" está en uso en ${uses} ${uses === 1 ? 'registro' : 'registros'}. Cámbialos antes de borrarla, o renómbrala.`,
        'CATALOG_IN_USE'
      );
    }
    await repository.destroy(entry, { transaction });
    await audit.log({ actor, action: 'catalogs.delete', entity: 'catalogs', entityId: entry.id, metadata: { type, name: entry.name }, transaction });
  });

/**
 * Valor que se guarda en el registro para lo que escribió el usuario (nombre o clave, sin
 * importar mayúsculas ni tildes). Lanza 422 en `field` si no está en el catálogo.
 */
const resolveValue = (entries, type, value) => {
  const needle = normalize(value);
  const entry = entries.find((e) => e.key === needle || normalize(e.name) === needle || e.key === slugify(String(value ?? '')));
  return entry ? storedValue(type, entry) : null;
};

const assertValue = async (type, value, companyId, field, transaction) => {
  const entries = await repository.findByType(type, companyId, { transaction });
  const resolved = resolveValue(entries, type, value);
  if (!resolved) {
    throw AppError.validation({ [field]: entries.length ? `Elige una ${NOUN[type]} de la lista.` : `Aún no hay ninguna ${NOUN[type]}: créala en Catálogos.` });
  }
  return resolved;
};

/** Para validar muchas filas a la vez (importación de Excel). */
const resolverFor = async (type, companyId, transaction) => {
  const entries = await repository.findByType(type, companyId, { transaction });
  return (value) => resolveValue(entries, type, value);
};

/** Entradas de un tipo como { key, name } y como mapa { clave: nombre }. */
const entriesOf = async (type, companyId, transaction) =>
  (await repository.findByType(type, companyId, { transaction })).map((e) => ({ key: e.key, name: e.name }));
const namesOf = async (type, companyId, transaction) =>
  Object.fromEntries((await entriesOf(type, companyId, transaction)).map((e) => [e.key, e.name]));

module.exports = { TYPES, entriesOf, namesOf, listAll, list, create, update, remove, assertValue, resolverFor };
