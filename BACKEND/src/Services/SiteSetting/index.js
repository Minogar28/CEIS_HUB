const config = require('../../Config');
const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const { MODULES, sectionKeys, mergeSections, fillFooter } = require('../../Shared/siteModules');
const { DEFAULT_MASCOT } = require('../../Shared/mascots');
// Contenido inicial que carga el seeder; aquí solo se usa para "Restaurar contenido original"
const initialContent = require('../../Database/seeders/data/contenido-sitio.json');
const media = require('../MediaFile');
const repository = require('../../Repositories/SiteSetting');

const FOOTER_KEY = 'footer';
const MODULE_PREFIX = 'module:';
const MEMORIES_KEY = 'memories';
const MASCOT_KEY = 'mascot';

/** Público. Solo lo guardado en la BD; sin fila, un pie vacío. */
const getFooter = async () => {
  const row = await repository.findByKey(FOOTER_KEY, config.companyId);
  return fillFooter(row ? row.value : null);
};

const lockSetting = (key, actor, transaction) =>
  repository.findByKey(key, actor.companyId, { transaction, lock: transaction.LOCK.UPDATE });

const saveSetting = (row, key, value, actor, transaction) =>
  row
    ? repository.update(row, { value, updatedBy: actor.id }, { transaction })
    : repository.create({ key, value, companyId: actor.companyId, createdBy: actor.id }, { transaction });

const updateFooter = async (value, actor) =>
  sequelize.transaction(async (transaction) => {
    const row = await lockSetting(FOOTER_KEY, actor, transaction);
    const saved = await saveSetting(row, FOOTER_KEY, value, actor, transaction);
    await audit.log({ actor, action: 'settings.update_footer', entity: 'site_settings', entityId: saved.id, transaction });
    return fillFooter(value);
  });

/** Público: fotos de "Recuerdos" (eventos pasados y trabajo con los estudiantes), en su orden. */
const getMemories = async () => {
  const row = await repository.findByKey(MEMORIES_KEY, config.companyId);
  return row ? row.value.photos || [] : [];
};

const updateMemories = async (photos, actor) =>
  sequelize.transaction(async (transaction) => {
    const row = await lockSetting(MEMORIES_KEY, actor, transaction);
    const previous = (row ? row.value.photos || [] : []).map((p) => p.image);
    const saved = await saveSetting(row, MEMORIES_KEY, { photos }, actor, transaction);
    await media.releaseImages(previous, photos.map((p) => p.image), transaction);
    await audit.log({ actor, action: 'settings.update_memories', entity: 'site_settings', entityId: saved.id, metadata: { count: photos.length }, transaction });
    return photos;
  });

/** Público: animación de la barra (y del pie en celulares). Sin fila, la del gato. */
const getMascot = async () => {
  const row = await repository.findByKey(MASCOT_KEY, config.companyId);
  return row ? row.value : DEFAULT_MASCOT;
};

const updateMascot = async (value, actor) =>
  sequelize.transaction(async (transaction) => {
    const row = await lockSetting(MASCOT_KEY, actor, transaction);
    const previous = (row ? row.value.gifs : []).map((g) => g.image);
    const saved = await saveSetting(row, MASCOT_KEY, value, actor, transaction);
    await media.releaseImages(previous, value.gifs.map((g) => g.image), transaction);
    await audit.log({ actor, action: 'settings.update_mascot', entity: 'site_settings', entityId: saved.id, metadata: { selected: value.selected }, transaction });
    return value;
  });

/** Público: secciones de todas las páginas en una sola respuesta, tal como están en la BD. */
const getModules = async () => {
  const rows = await repository.findByPrefix(MODULE_PREFIX, config.companyId);
  const stored = new Map(rows.map((r) => [r.key.slice(MODULE_PREFIX.length), r.value.sections]));
  return Object.fromEntries(MODULES.map((m) => [m, mergeSections(m, stored.get(m))]));
};

const imagesOf = (sections = []) => sections.flatMap((s) => (s.items || []).map((i) => i.image));

const updateModule = async (module, sections, actor) => {
  const keys = sections.map((s) => s.key);
  const known = sectionKeys(module);
  if (new Set(keys).size !== keys.length || keys.some((k) => !known.includes(k))) {
    throw AppError.validation({ sections: 'Hay secciones repetidas o que no pertenecen a esta página' });
  }
  return sequelize.transaction(async (transaction) => {
    const key = MODULE_PREFIX + module;
    const row = await lockSetting(key, actor, transaction);
    const previous = imagesOf(row ? row.value.sections : []);
    const saved = await saveSetting(row, key, { sections }, actor, transaction);
    await media.releaseImages(previous, imagesOf(sections), transaction);
    await audit.log({ actor, action: 'settings.update_module', entity: 'site_settings', entityId: saved.id, metadata: { module }, transaction });
    return mergeSections(module, sections);
  });
};

/** Vuelve a guardar en la BD el contenido inicial de la página (el que carga el seeder). */
const resetModule = async (module, actor) =>
  sequelize.transaction(async (transaction) => {
    const key = MODULE_PREFIX + module;
    const sections = mergeSections(module, initialContent.modules[module]);
    const row = await lockSetting(key, actor, transaction);
    const previous = imagesOf(row ? row.value.sections : []);
    const saved = await saveSetting(row, key, { sections }, actor, transaction);
    // Después de guardar: una foto solo se borra si ya nadie la usa
    await media.releaseImages(previous, imagesOf(sections), transaction);
    await audit.log({ actor, action: 'settings.reset_module', entity: 'site_settings', entityId: saved.id, metadata: { module }, transaction });
    return sections;
  });

module.exports = { getFooter, updateFooter, getMascot, updateMascot, getMemories, updateMemories, getModules, updateModule, resetModule };
