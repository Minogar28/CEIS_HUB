const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const config = require('../Config');

const createLimiter = ({ limit, message, keyGenerator }) =>
  rateLimit({
    windowMs: config.rateLimit.windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    ...(keyGenerator ? { keyGenerator } : {}),
    message: { message, code: 'TOO_MANY_REQUESTS' },
  });

/** Por cuenta, no por IP: en la universidad muchas personas comparten la misma IP. Va después de verifyJWT. */
const byUser = (req) => (req.user ? `user:${req.user.id}` : ipKeyGenerator(req.ip));

/** Límite para endpoints públicos de escritura (login, registro, formularios). */
const publicWriteLimiter = createLimiter({
  limit: config.rateLimit.max,
  message: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
});

/** Renovación de sesión y conteo de visitas: frecuentes por diseño, pero no ilimitados. */
const backgroundLimiter = createLimiter({
  limit: config.rateLimit.backgroundMax,
  message: 'Demasiadas solicitudes. Espera unos minutos.',
});

/** Subidas (fotos, adjuntos, documentos, Excel): cada una ocupa memoria y disco. */
const uploadLimiter = createLimiter({
  limit: config.rateLimit.uploadMax,
  keyGenerator: byUser,
  message: 'Subiste demasiados archivos seguidos. Espera unos minutos e inténtalo de nuevo.',
});

/** Cambio de contraseña: con una sesión ajena abierta se podría probar la clave actual sin límite. */
const passwordLimiter = createLimiter({
  limit: config.rateLimit.max,
  keyGenerator: byUser,
  message: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
});

/** Corazones y estrellas: un clic por acción, pero un script podría martillar la tabla. */
const reactionLimiter = createLimiter({
  limit: config.rateLimit.backgroundMax,
  keyGenerator: byUser,
  message: 'Demasiadas reacciones seguidas. Espera unos minutos.',
});

module.exports = { createLimiter, byUser, passwordLimiter, reactionLimiter, publicWriteLimiter, backgroundLimiter, uploadLimiter };
