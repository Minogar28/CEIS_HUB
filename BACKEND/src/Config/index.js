const env =  process.env.NODE_ENV || 'dev';

var defaultConfig;

switch (env) {
  case 'production':
    defaultConfig = require('./production.config.js');
    break;
  case 'dev':
    defaultConfig = require('./dev.config.js');
    break;
  default:
    defaultConfig = require('./dev.config.js');
    break;
}

module.exports = defaultConfig;
