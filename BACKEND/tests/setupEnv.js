process.env.NODE_ENV = 'test';
process.env.REGISTER_EMAIL_DOMAIN = 'unicartagena.edu.co';
process.env.STORAGE_DRIVER = 'local';
process.env.INTEGRATIONS_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString('base64');
process.env.GOOGLE_OAUTH_CLIENT_ID = '';
process.env.GOOGLE_OAUTH_CLIENT_SECRET = '';
process.env.SMTP_HOST = '';
process.env.MAX_UPLOAD_BYTES = String(1024 * 1024);
