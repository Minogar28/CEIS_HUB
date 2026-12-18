const { MediaFile, News, Event, Seedbed } = require('../../Models');

const ENTITY_MODELS = { news: News, events: Event, seedbeds: Seedbed };

const findByPublicId = (publicId, options = {}) => MediaFile.findOne({ where: { publicId }, ...options });
const findImages = (publicIds, options = {}) => MediaFile.findAll({ where: { publicId: publicIds, usage: 'imagen' }, ...options });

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

module.exports = { findByPublicId, findImages, listAttachments, findAttachments, countAttachments, entityExists, create, destroyMany };
