const { findAll, findById } = require('./find');

module.exports = { findAll, findById, create: require('./create'), update: require('./update'), remove: require('./delete') };
