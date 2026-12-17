const jwt = require('jsonwebtoken');
const config = require('../Config');
const AppError = require('../Shared/errors/AppError');
const authService = require('../Services/Auth');

const readBearer = (req) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  return scheme === 'Bearer' && token ? token : null;
};

/**
 * Exige un JWT válido y reconstruye el usuario DESDE LA BD (permisos vigentes,
 * no los congelados en el payload). Deja `req.user` con el principal.
 * 401 solo cuando falta o venció el token; los permisos se validan aparte (403).
 */
const verifyJWT = async (req, res, next) => {
  const token = readBearer(req);
  if (!token) throw AppError.unauthorized('Debes iniciar sesión para continuar.');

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

/** Igual que verifyJWT pero sin exigir sesión: rutas públicas que cambian si hay usuario. */
const optionalAuth = async (req, res, next) => {
  const token = readBearer(req);
  if (!token) return next();
  try {
    const payload = jwt.verify(token, config.auth.jwtSecret);
    req.user = (await authService.loadPrincipal(payload.sub)) || undefined;
  } catch {
    req.user = undefined;
  }
  return next();
};

module.exports = { verifyJWT, optionalAuth };
