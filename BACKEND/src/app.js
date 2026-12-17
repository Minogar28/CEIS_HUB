const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const config = require('./Config');
const logger = require('./Shared/logger');
const routes = require('./Routes');
const { errorHandler, notFound } = require('./Middlewares');

const app = express();

app.disable('x-powered-by');
// Detrás de un proxy (nginx, Render, etc.) para que el rate-limit vea la IP real
if (config.isProduction) app.set('trust proxy', 1);

app.use(helmet());
app.use(cors(config.cors));
app.use(express.json({ limit: '1mb' }));

if (!config.isTest) {
  app.use((req, res, next) => {
    const started = Date.now();
    res.on('finish', () => logger.info(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - started}ms`));
    next();
  });
}

// Swagger solo fuera de producción
if (!config.isProduction) {
  try {
    const swaggerUi = require('swagger-ui-express'); // eslint-disable-line global-require
    const swaggerDocument = require('../swagger-output.json'); // eslint-disable-line global-require
    app.use('/swagger', helmet({ contentSecurityPolicy: false }), swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  } catch {
    logger.warn('Swagger no disponible: ejecuta npm run swagger');
  }
}

app.use('/api', routes);
app.use('/api', notFound);
app.use(errorHandler);

module.exports = app;
