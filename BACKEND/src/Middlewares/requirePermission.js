const AppError = require('../Shared/errors/AppError');
const { hasPermission } = require('../Shared/authorization');

/** Exige TODOS los permisos indicados. Usar después de verifyJWT. */
const requirePermission = (...keys) => (req, res, next) => {
  if (!req.user) throw AppError.unauthorized();
  if (!keys.every((key) => hasPermission(req.user, key))) throw AppError.forbidden();
  next();
};

/** Exige AL MENOS UNO de los permisos indicados. */
const requireAnyPermission = (...keys) => (req, res, next) => {
  if (!req.user) throw AppError.unauthorized();
  if (!keys.some((key) => hasPermission(req.user, key))) throw AppError.forbidden();
  next();
};

module.exports = { requirePermission, requireAnyPermission };
