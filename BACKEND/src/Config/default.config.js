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
      password: process.env.DB_PASSWORD || 'CEISHUB'
    }
  },
  server: {
    host: '0.0.0.0',
    port: 8090,
    enableDebugMode: true,
  },
  aws: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION ,
    bucketName: process.env.AWS_BUCKET_NAME
  }
};

module.exports = Object.freeze(config);