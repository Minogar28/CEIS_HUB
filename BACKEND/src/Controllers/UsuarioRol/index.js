const create = require('./create');
const { findAll, findById } = require('./find');
const update = require('./update');
const remove = require('./delete');

module.exports = { create, findAll, findById, update, remove };
