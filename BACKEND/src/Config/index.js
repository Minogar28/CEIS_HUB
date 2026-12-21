const path = require('path');
const env = require('./env');

const isProduction = env.NODE_ENV === 'production';
const isTest = env.NODE_ENV === 'test';

const corsAllowList = env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean);
const LOCALHOST = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
// En dev se acepta cualquier localhost (Vite cambia de puerto si está ocupado)
const isAllowedOrigin = (origin) => corsAllowList.includes(origin) || (!isProduction && LOCALHOST.test(origin));

/** Configuración única de la aplicación, derivada de las variables ya validadas. */
const config = {
  env: env.NODE_ENV,
  isProduction,
  isTest,
  server: {
    host: env.HOST,
    port: env.PORT,
    trustProxyHops: env.TRUST_PROXY_HOPS,
  },
  db: {
    host: env.DB_HOST,
    port: env.DB_PORT,
    database: isTest ? env.TEST_DB_NAME || `${env.DB_NAME}_TEST` : env.DB_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    logging: env.DB_LOGGING,
    ssl: env.DB_SSL,
  },
  auth: {
    jwtSecret: env.JWT_SECRET,
    accessTokenSeconds: env.ACCESS_TOKEN_MINUTES * 60,
    sessionSeconds: env.SESSION_DAYS * 24 * 60 * 60,
    cookieSecure: env.COOKIE_SECURE ? env.COOKIE_SECURE === 'true' : isProduction || env.COOKIE_SAMESITE === 'none',
    cookieSameSite: env.COOKIE_SAMESITE,
    bcryptRounds: isTest ? 4 : env.BCRYPT_ROUNDS,
    registerEmailDomain: env.REGISTER_EMAIL_DOMAIN.toLowerCase(),
    passwordResetTtlMinutes: 60,
  },
  companyId: env.COMPANY_ID,
  corsOrigins: corsAllowList,
  isAllowedOrigin,
  cors: {
    origin: (origin, cb) => cb(null, !origin || isAllowedOrigin(origin)),
    credentials: true, // la sesión viaja en cookies
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Content-Disposition'],
  },
  rateLimit: {
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: isTest ? 10000 : env.RATE_LIMIT_MAX,
    uploadMax: isTest ? 10000 : env.RATE_LIMIT_UPLOAD_MAX,
    backgroundMax: isTest ? 10000 : env.RATE_LIMIT_BACKGROUND_MAX,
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
  google: {
    clientId: env.GOOGLE_OAUTH_CLIENT_ID,
    clientSecret: env.GOOGLE_OAUTH_CLIENT_SECRET,
    // Pasa por el mismo origen del sitio (Vite o nginx reenvían /api al backend)
    redirectUri: env.GOOGLE_OAUTH_REDIRECT_URI || `${env.APP_URL.replace(/\/$/, '')}/api/integrations/google/callback`,
    encryptionKey: env.INTEGRATIONS_ENCRYPTION_KEY,
  },
  seed: {
    adminEmail: env.SEED_ADMIN_EMAIL,
    adminPassword: env.SEED_ADMIN_PASSWORD,
  },
};

module.exports = Object.freeze(config);
