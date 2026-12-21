const path = require('path');
const { z } = require('zod');

require('dotenv').config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

const bool = (fallback) =>
  z
    .enum(['true', 'false'])
    .default(fallback ? 'true' : 'false')
    .transform((v) => v === 'true');

/**
 * Esquema de variables de entorno. Se valida UNA vez al arrancar: si falta algo
 * obligatorio el proceso termina con un mensaje claro en vez de fallar en la
 * primera petición (p. ej. JWT_SECRET vacío rompía el primer login).
 */
const schema = z
  .object({
    NODE_ENV: z.enum(['dev', 'development', 'test', 'production']).default('dev'),
    HOST: z.string().default('0.0.0.0'),
    PORT: z.coerce.number().int().positive().default(8090),

    DB_HOST: z.string().default('localhost'),
    DB_PORT: z.coerce.number().int().positive().default(5432),
    DB_NAME: z.string().min(1),
    DB_USER: z.string().min(1),
    DB_PASSWORD: z.string().default(''),
    TEST_DB_NAME: z.string().optional(),
    DB_LOGGING: bool(false),
    // true para Postgres administrados que exigen TLS (Supabase, Neon, RDS...)
    DB_SSL: bool(false),

    JWT_SECRET: z.string().min(16, 'JWT_SECRET debe tener al menos 16 caracteres'),
    // El token de acceso vence pronto y se renueva solo con la cookie de sesión
    ACCESS_TOKEN_MINUTES: z.coerce.number().int().min(1).max(1440).default(15),
    SESSION_DAYS: z.coerce.number().int().min(1).max(90).default(7),
    COOKIE_SECURE: z.enum(['true', 'false']).optional(),
    COOKIE_SAMESITE: z.enum(['strict', 'lax', 'none']).default('strict'),
    BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(15).default(12),
    REGISTER_EMAIL_DOMAIN: z.string().default(''),
    COMPANY_ID: z.coerce.number().int().positive().default(1),

    CORS_ORIGIN: z.string().default(''),
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(10).default(1),

    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(15 * 60 * 1000),
    RATE_LIMIT_MAX: z.coerce.number().int().positive().default(20),
    RATE_LIMIT_UPLOAD_MAX: z.coerce.number().int().positive().default(60),
    RATE_LIMIT_BACKGROUND_MAX: z.coerce.number().int().positive().default(600),

    APP_URL: z.string().default('http://localhost:5173'),
    SMTP_HOST: z.string().default(''),
    SMTP_PORT: z.coerce.number().int().positive().default(587),
    SMTP_USER: z.string().default(''),
    SMTP_PASSWORD: z.string().default(''),
    MAIL_FROM: z.string().default('CEIS HUB <no-reply@unicartagena.edu.co>'),
    CONTACT_INBOX: z.string().default(''),

    STORAGE_DRIVER: z.enum(['local', 'drive']).default('local'),
    STORAGE_LOCAL_DIR: z.string().default('storage'),
    GOOGLE_APPLICATION_CREDENTIALS: z.string().default(''),
    GOOGLE_DRIVE_ROOT_FOLDER_ID: z.string().default(''),
    MAX_UPLOAD_BYTES: z.coerce.number().int().positive().default(25 * 1024 * 1024),

    // Cuenta de Google (OAuth) para crear documentos y formularios. Ver docs/INTEGRACION_GOOGLE.md
    GOOGLE_OAUTH_CLIENT_ID: z.string().default(''),
    GOOGLE_OAUTH_CLIENT_SECRET: z.string().default(''),
    GOOGLE_OAUTH_REDIRECT_URI: z.string().default(''),
    // 32 bytes en base64 o hex. Cifra el token de Google y el secreto guardados desde el panel
    INTEGRATIONS_ENCRYPTION_KEY: z.string().default(''),

    SEED_ADMIN_EMAIL: z.string().default(''),
    SEED_ADMIN_PASSWORD: z.string().default(''),
  })
  .superRefine((env, ctx) => {
    if (env.COOKIE_SAMESITE === 'none' && env.COOKIE_SECURE === 'false') {
      ctx.addIssue({ code: 'custom', path: ['COOKIE_SECURE'], message: 'COOKIE_SAMESITE=none exige cookies seguras' });
    }
    if (env.NODE_ENV !== 'production') return;
    if (env.JWT_SECRET.length < 32) {
      ctx.addIssue({ code: 'custom', path: ['JWT_SECRET'], message: 'En producción debe tener 32+ caracteres' });
    }
    if (!env.CORS_ORIGIN) {
      ctx.addIssue({ code: 'custom', path: ['CORS_ORIGIN'], message: 'Obligatorio en producción' });
    }
    if (env.GOOGLE_OAUTH_CLIENT_ID && !env.INTEGRATIONS_ENCRYPTION_KEY) {
      ctx.addIssue({ code: 'custom', path: ['INTEGRATIONS_ENCRYPTION_KEY'], message: 'Obligatorio en producción (cifra las credenciales de Google)' });
    }
    if (env.STORAGE_DRIVER === 'drive' && !env.GOOGLE_DRIVE_ROOT_FOLDER_ID) {
      ctx.addIssue({ code: 'custom', path: ['GOOGLE_DRIVE_ROOT_FOLDER_ID'], message: 'Obligatorio con STORAGE_DRIVER=drive' });
    }
  });

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const detail = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
   
  console.error(`Configuración inválida en .env:\n${detail}`);
  process.exit(1);
}

module.exports = parsed.data;
