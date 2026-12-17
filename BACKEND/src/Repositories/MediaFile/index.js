const { MediaFile, News, Event, Seedbed } = require('../../Models');

const ENTITY_MODELS = { news: News, events: Event, seedbeds: Seedbed };

const findById = (id, options = {}) => MediaFile.findByPk(id, options);

const listAttachments = (entity, entityId, companyId) =>
  MediaFile.findAll({
    where: { usage: 'adjunto', entity, entityId, companyId },
    order: [['createdAt', 'ASC'], ['id', 'ASC']],
  });

const findAttachments = (entity, entityId, options = {}) =>
  MediaFile.findAll({ where: { usage: 'adjunto', entity, entityId }, ...options });

const countAttachments = (entity, entityId, options = {}) =>
  MediaFile.count({ where: { usage: 'adjunto', entity, entityId }, ...options });

/** ¿Existe el registro dueño del adjunto en la empresa? */
const entityExists = async (entity, entityId, companyId, options = {}) =>
  Boolean(await ENTITY_MODELS[entity].findOne({ where: { id: entityId, companyId }, attributes: ['id'], ...options }));

const create = (data, options = {}) => MediaFile.create(data, options);

const destroyMany = (ids, options = {}) => (ids.length ? MediaFile.destroy({ where: { id: ids }, ...options }) : 0);

module.exports = { findById, listAttachments, findAttachments, countAttachments, entityExists, create, destroyMany };
