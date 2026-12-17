const { Op } = require('sequelize');
const { Permission } = require('../../Models');

const findAllActive = () => Permission.findAll({ where: { isActive: true }, order: [['module', 'ASC'], ['key', 'ASC']] });

const findByKeys = (keys, options = {}) =>
  Permission.findAll({ where: { key: { [Op.in]: keys }, isActive: true }, ...options });

module.exports = { findAllActive, findByKeys };
