const { Op } = require('sequelize');
const { SiteSetting } = require('../../Models');

const findByKey = (key, companyId, options = {}) => SiteSetting.findOne({ where: { key, companyId }, ...options });
const findByPrefix = (prefix, companyId) => SiteSetting.findAll({ where: { key: { [Op.startsWith]: prefix }, companyId } });
const create = (data, options) => SiteSetting.create(data, options);
const update = (setting, data, options) => setting.update(data, options);
const destroy = (setting, options) => setting.destroy(options);

module.exports = { findByKey, findByPrefix, create, update, destroy };
