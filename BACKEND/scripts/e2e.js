/**
 * Backend para las pruebas E2E del frontend (Playwright), sobre una BD propia
 * <DB_NAME>_E2E para no chocar con la de Jest ni con la de desarrollo.
 *
 *   node scripts/e2e.js prepare   # BD limpia + migraciones + seeders + datos demo
 *   node scripts/e2e.js serve     # API en E2E_PORT (8191 por defecto)
 *   node scripts/e2e.js           # ambos
 *
 * Las cuentas demo usan la contraseña E2E_PASSWORD (Secreta123 por defecto).
 */
const { execFileSync, spawn } = require('child_process');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const env = {
  ...process.env,
  NODE_ENV: 'test',
  TEST_DB_NAME: process.env.E2E_DB_NAME || `${process.env.DB_NAME || 'CEISHUB'}_E2E`,
  PORT: process.env.E2E_PORT || '8191',
  DEMO_USERS_PASSWORD: process.env.E2E_PASSWORD || 'Secreta123',
  REGISTER_EMAIL_DOMAIN: 'unicartagena.edu.co',
  STORAGE_DRIVER: 'local',
  SMTP_HOST: '',
};
const root = path.resolve(__dirname, '..');
const node = (script) => execFileSync(process.execPath, [script], { cwd: root, env, stdio: 'inherit' });

const prepare = () => {
  node(path.join('scripts', 'e2e-reset-db.js'));
  node(path.join('scripts', 'seed-demo.js'));
};

const serve = () => {
  const child = spawn(process.execPath, [path.join('src', 'index.js')], { cwd: root, env, stdio: 'inherit' });
  const stop = () => child.kill('SIGTERM');
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
  child.on('exit', (code) => process.exit(code ?? 0));
};

const command = process.argv[2];
if (command !== 'serve') prepare();
if (command !== 'prepare') serve();
