const config = require('../Config');
const AppError = require('../Shared/errors/AppError');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const isTrustedOrigin = (req) => {
  const { origin } = req.headers;
  // Los navegadores siempre envían Origin al escribir; sin él es un cliente de servidor
  if (!origin || config.isAllowedOrigin(origin)) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false; // "null" u origen opaco
  }
};

/** Segunda barrera contra CSRF (además de SameSite) cuando la sesión viaja en cookie. */
const assertTrustedOrigin = (req) => {
  if (!SAFE_METHODS.has(req.method) && !isTrustedOrigin(req)) {
    throw AppError.forbidden('La solicitud proviene de un sitio no autorizado.', 'UNTRUSTED_ORIGIN');
  }
};

const verifyOrigin = (req, res, next) => {
  assertTrustedOrigin(req);
  next();
};

module.exports = { verifyOrigin, assertTrustedOrigin };
