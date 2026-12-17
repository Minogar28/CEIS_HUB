const path = require('path');
const env = require('./env');

const isProduction = env.NODE_ENV === 'production';
const isTest = env.NODE_ENV === 'test';

const corsAllowList = env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean);
const LOCALHOST = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

/** Configuración única de la aplicación, derivada de las variables ya validadas. */
const config = {
  env: env.NODE_ENV,
  isProduction,
  isTest,
  server: {
    host: env.HOST,
    port: env.PORT,
  },
  db: {
    host: env.DB_HOST,
    port: env.DB_PORT,
    database: isTest ? env.TEST_DB_NAME || `${env.DB_NAME}_TEST` : env.DB_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    logging: env.DB_LOGGING,
  },
  auth: {
    jwtSecret: env.JWT_SECRET,
    jwtExpiresIn: env.JWT_EXPIRES_IN,
    bcryptRounds: isTest ? 4 : env.BCRYPT_ROUNDS,
    registerEmailDomain: env.REGISTER_EMAIL_DOMAIN.toLowerCase(),
    passwordResetTtlMinutes: 60,
  },
  companyId: env.COMPANY_ID,
  corsOrigins: corsAllowList,
  cors: {
    // En dev se acepta cualquier localhost (Vite cambia de puerto si está ocupado)
    origin: (origin, cb) => {
      if (!origin || corsAllowList.includes(origin)) return cb(null, true);
      if (!isProduction && LOCALHOST.test(origin)) return cb(null, true);
      return cb(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Content-Disposition'],
  },
  rateLimit: {
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: isTest ? 10000 : env.RATE_LIMIT_MAX,
  },
  mail: {
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    user: env.SMTP_USER,
    password: env.SMTP_PASSWORD,
    from: env.MAIL_FROM,
    contactInbox: env.CONTACT_INBOX,
    appUrl: env.APP_URL.replace(/\/$/, ''),
  },
  storage: {
    driver: env.STORAGE_DRIVER,
    localDir: path.resolve(__dirname, '../..', isTest ? 'storage-test' : env.STORAGE_LOCAL_DIR),
    googleCredentials: env.GOOGLE_APPLICATION_CREDENTIALS,
    driveRootFolderId: env.GOOGLE_DRIVE_ROOT_FOLDER_ID,
    maxUploadBytes: env.MAX_UPLOAD_BYTES,
  },
  seed: {
    adminEmail: env.SEED_ADMIN_EMAIL,
    adminPassword: env.SEED_ADMIN_PASSWORD,
  },
};

module.exports = Object.freeze(config);
