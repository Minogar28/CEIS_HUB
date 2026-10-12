// Cargar variables de entorno
require('dotenv').config();

var config = {
  env: 'dev',
  db: {
    postgres: {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5433,
      database: process.env.DB_NAME || 'CEISHUB',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'CEISHUB',
      // DB_SYNC: false | true (crea tablas) | alter (actualiza columnas) | force (recrea)
      sync: process.env.DB_SYNC || 'false'
    }
  },
  server: {
    host: '0.0.0.0',
    port: 8090,
    enableDebugMode: true,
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
  aws: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION ,
    bucketName: process.env.AWS_BUCKET_NAME
  }
};

module.exports = Object.freeze(config);