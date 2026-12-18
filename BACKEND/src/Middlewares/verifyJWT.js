const jwt = require('jsonwebtoken');
const config = require('../Config');
const AppError = require('../Shared/errors/AppError');
const { readAccessToken } = require('../Shared/sessionCookies');
const { assertTrustedOrigin } = require('./verifyOrigin');
const authService = require('../Services/Auth');

const readBearer = (req) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  return scheme === 'Bearer' && token ? token : null;
};

/** El navegador usa la cookie HttpOnly; Swagger y los scripts pueden usar Bearer. */
const readToken = (req) => {
  const bearer = readBearer(req);
  return bearer ? { token: bearer, fromCookie: false } : { token: readAccessToken(req), fromCookie: true };
};

/**
 * Exige un JWT válido y reconstruye el usuario DESDE LA BD (permisos vigentes,
 * no los congelados en el payload). Deja `req.user` con el principal.
 * 401 solo cuando falta o venció el token; los permisos se validan aparte (403).
 */
const verifyJWT = async (req, res, next) => {
  const { token, fromCookie } = readToken(req);
  if (!token) throw AppError.unauthorized('Debes iniciar sesión para continuar.');
  if (fromCookie) assertTrustedOrigin(req);

  let payload;
  try {
    payload = jwt.verify(token, config.auth.jwtSecret);
  } catch {
    throw AppError.unauthorized();
  }

  const principal = await authService.loadPrincipal(payload.sub);
  if (!principal) throw AppError.unauthorized();

  req.user = principal;
  next();
};

/**
 * Igual que verifyJWT pero sin exigir sesión: rutas públicas que cambian si hay usuario.
 * Si la cookie trae un token VENCIDO responde 401 para que el cliente renueve la sesión;
 * seguir como visitante le ocultaría al usuario datos que sí puede ver.
 */
const optionalAuth = async (req, res, next) => {
  const { token, fromCookie } = readToken(req);
  if (!token) return next();
  let payload;
  try {
    payload = jwt.verify(token, config.auth.jwtSecret);
  } catch (error) {
    if (fromCookie && error instanceof jwt.TokenExpiredError) throw AppError.unauthorized();
    return next();
  }
  req.user = (await authService.loadPrincipal(payload.sub)) || undefined;
  return next();
};

module.exports = { verifyJWT, optionalAuth };
