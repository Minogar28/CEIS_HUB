const AppError = require('../Shared/errors/AppError');
const { hasPermission } = require('../Shared/authorization');

/** Deja en el middleware qué permisos exige: lo lee swagger.js para documentar la ruta. */
const describe = (middleware, mode, keys) => Object.assign(middleware, { permissions: { mode, keys } });

/** Exige TODOS los permisos indicados. Usar después de verifyJWT. */
const requirePermission = (...keys) =>
  describe(
    (req, res, next) => {
      if (!req.user) throw AppError.unauthorized();
      if (!keys.every((key) => hasPermission(req.user, key))) throw AppError.forbidden();
      next();
    },
    'all',
    keys
  );

/** Exige AL MENOS UNO de los permisos indicados. */
const requireAnyPermission = (...keys) =>
  describe(
    (req, res, next) => {
      if (!req.user) throw AppError.unauthorized();
      if (!keys.some((key) => hasPermission(req.user, key))) throw AppError.forbidden();
      next();
    },
    'any',
    keys
  );

module.exports = { requirePermission, requireAnyPermission };
