const { findAll, findById, findAllUnpaginated } = require('./find');

module.exports = {
  findAll,
  findById,
  findAllUnpaginated,
  create: require('./create'),
  update: require('./update'),
  remove: require('./delete'),
};
