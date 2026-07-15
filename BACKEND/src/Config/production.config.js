// Cargar variables de entorno
require('dotenv').config();

var config = {
  env: 'production',
  db: {
    postgres: {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    }
  },
  server: {
    host: '0.0.0.0',
    port: process.env.PORT || 8090,
    enableDebugMode: false,
  },
  newrelic: {
    app_name: process.env.NEW_RELIC_APP_NAME || '',
    license_key: process.env.NEW_RELIC_LICENSE_KEY || ''
  }
};

module.exports = Object.freeze(config);
