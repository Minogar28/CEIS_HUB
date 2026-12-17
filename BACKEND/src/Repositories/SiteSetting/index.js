const { SiteSetting } = require('../../Models');

const findByKey = (key, companyId, options = {}) => SiteSetting.findOne({ where: { key, companyId }, ...options });
const create = (data, options) => SiteSetting.create(data, options);
const update = (setting, data, options) => setting.update(data, options);

module.exports = { findByKey, create, update };
