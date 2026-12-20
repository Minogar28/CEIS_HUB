const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const config = require('../Config');

/**
 * Cada llamada crea un contador propio: dos limitadores nunca comparten cupo.
 * Con `skipSuccessfulRequests` solo cuentan las respuestas con error (>= 400).
 */
const createLimiter = ({ limit, message, keyGenerator, skipSuccessfulRequests = false }) =>
  rateLimit({
    windowMs: config.rateLimit.windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skipSuccessfulRequests,
    ...(keyGenerator ? { keyGenerator } : {}),
    message: { message, code: 'TOO_MANY_REQUESTS' },
  });

/** Por cuenta, no por IP: en la universidad muchas personas comparten la misma IP. Va después de verifyJWT. */
const byUser = (req) => (req.user ? `user:${req.user.id}` : ipKeyGenerator(req.ip));

const TOO_MANY_ATTEMPTS = 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.';

/*
 * Endpoints públicos de escritura: un cupo POR FUNCIÓN. En la universidad muchas personas comparten
 * la IP; con un cupo común, 20 mensajes de contacto bloqueaban el login de todos.
 */

/** Login: solo cuentan los intentos fallidos; entrar bien no gasta cupo. */
const loginLimiter = createLimiter({ limit: config.rateLimit.max, skipSuccessfulRequests: true, message: TOO_MANY_ATTEMPTS });

/** Registro de cuentas. */
const registerLimiter = createLimiter({ limit: config.rateLimit.max, message: TOO_MANY_ATTEMPTS });

/** Olvidé mi clave, restablecer y verificar correo (cada uno envía correo o prueba un token). */
const accountRecoveryLimiter = createLimiter({ limit: config.rateLimit.max, message: TOO_MANY_ATTEMPTS });

/** Formulario de contacto. */
const contactLimiter = createLimiter({
  limit: config.rateLimit.max,
  message: 'Enviaste demasiados mensajes seguidos. Espera unos minutos e inténtalo de nuevo.',
});

/** Inscripciones a eventos y postulaciones a semilleros. */
const enrollmentLimiter = createLimiter({
  limit: config.rateLimit.max,
  message: 'Demasiadas inscripciones seguidas. Espera unos minutos e inténtalo de nuevo.',
});

/** Cualquier otro formulario público que no tenga cupo propio. */
const publicWriteLimiter = createLimiter({ limit: config.rateLimit.max, message: TOO_MANY_ATTEMPTS });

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
const passwordLimiter = createLimiter({ limit: config.rateLimit.max, keyGenerator: byUser, message: TOO_MANY_ATTEMPTS });

/** Corazones y estrellas: un clic por acción, pero un script podría martillar la tabla. */
const reactionLimiter = createLimiter({
  limit: config.rateLimit.backgroundMax,
  keyGenerator: byUser,
  message: 'Demasiadas reacciones seguidas. Espera unos minutos.',
});

module.exports = {
  createLimiter,
  byUser,
  passwordLimiter,
  reactionLimiter,
  loginLimiter,
  registerLimiter,
  accountRecoveryLimiter,
  contactLimiter,
  enrollmentLimiter,
  publicWriteLimiter,
  backgroundLimiter,
  uploadLimiter,
};
