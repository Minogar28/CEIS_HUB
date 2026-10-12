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
      // DB_SYNC: false | true (crea tablas) | alter (actualiza columnas) | force (recrea)
      sync: process.env.DB_SYNC || 'false'
    }
  },
  server: {
    host: '0.0.0.0',
    port: process.env.PORT || 8090,
    enableDebugMode: false,
  },
  auth: {
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h'
  },
  cors: {
    // Separar multiples origenes con coma en CORS_ORIGIN
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
      : '*',
    methods: (process.env.CORS_METHODS || 'GET,POST,PUT,DELETE,OPTIONS')
      .split(',')
      .map((m) => m.trim()),
    allowedHeaders: (process.env.CORS_ALLOWED_HEADERS || 'Content-Type,Authorization')
      .split(',')
      .map((h) => h.trim()),
  },
  newrelic: {
    app_name: process.env.NEW_RELIC_APP_NAME || '',
    license_key: process.env.NEW_RELIC_LICENSE_KEY || ''
  }
};

module.exports = Object.freeze(config);
