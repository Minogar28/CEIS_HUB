const fs = require('fs');
const path = require('path');
const config = require('./Config');
const logger = require('./Shared/logger');
const postgres = require('./Database/postgres/sequelize');
const { migrator } = require('./Database/migrator');
require('./Models');

const BASE_PORT = config.server.port;
const MAX_PORT_ATTEMPTS = config.isProduction ? 0 : 10;

// El proxy de Vite lee este archivo para apuntar al puerto real del backend
const writePortFile = (port) => {
  try {
    fs.writeFileSync(path.join(__dirname, '..', '.backend-port'), String(port), 'utf-8');
  } catch (error) {
    logger.warn(`No se pudo escribir .backend-port: ${error.message}`);
  }
};

const listen = (app, port, attemptsLeft) => {
  const server = app.listen(port, config.server.host, () => {
    if (!config.isTest) writePortFile(port); // los arranques de prueba no deben mover el proxy de dev
    if (port !== BASE_PORT) logger.warn(`Puerto ${BASE_PORT} ocupado, usando ${port}`);
    logger.info(`API en http://localhost:${port}/api (${config.env})`);
    if (!config.isProduction) logger.info(`Swagger en http://localhost:${port}/swagger`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE' && attemptsLeft > 0) return listen(app, port + 1, attemptsLeft - 1);
    logger.error(`No se pudo iniciar el servidor: ${error.message}`);
    return process.exit(1);
  });

  const shutdown = () => server.close(() => postgres.close().then(() => process.exit(0)));
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
};

const start = async () => {
  await postgres.connect();
  const pending = await migrator.pending();
  if (pending.length) {
    logger.warn(`Hay ${pending.length} migración(es) pendiente(s): ejecuta npm run db:migrate`);
  }
  const app = require('./app'); // eslint-disable-line global-require
  listen(app, BASE_PORT, MAX_PORT_ATTEMPTS);
};

start().catch((error) => {
  logger.error(`Error al arrancar: ${error.message}`);
  process.exit(1);
});
