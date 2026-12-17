const { rateLimit } = require('express-rate-limit');
const config = require('../Config');

/** Límite para endpoints públicos de escritura (login, registro, formularios). */
const publicWriteLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  limit: config.rateLimit.max,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
    code: 'TOO_MANY_REQUESTS',
  },
});

module.exports = { publicWriteLimiter };
