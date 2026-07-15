// Cargar variables de entorno
require('dotenv').config();

const defaults = require('../Config/default.config');

const config = {};

module.exports = Object.freeze(Object.assign({}, defaults, config));
