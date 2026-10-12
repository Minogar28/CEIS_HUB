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
    // Puerto base — si esta ocupado, Index.js intenta el siguiente (hasta +10)
    port: process.env.PORT || 8090,
    enableDebugMode: true,
  },
  auth: {
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h'
  },
  cors: {
    // Dev: origenes de CORS_ORIGIN + cualquier localhost (puertos dinamicos).
    // Si Vite salta a otro puerto (5174...) no hay que tocar nada.
    origin: (origin, cb) => {
      const allowed = (process.env.CORS_ORIGIN || '')
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean);
      const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || '');
      if (!origin || allowed.includes(origin) || isLocalhost) {
        return cb(null, true);
      }
      return cb(new Error(`Origen no permitido por CORS: ${origin}`));
    },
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