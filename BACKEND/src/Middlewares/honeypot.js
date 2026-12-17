const AppError = require('../Shared/errors/AppError');

/**
 * Los formularios públicos llevan un campo oculto `website`. Un humano lo deja
 * vacío; si llega con valor, es un bot. Complementa (no sustituye) al rate-limit.
 */
const honeypot = (req, res, next) => {
  if (req.body && typeof req.body.website === 'string' && req.body.website.trim() !== '') {
    throw AppError.badRequest('No se pudo procesar la solicitud.', 'REJECTED');
  }
  next();
};

module.exports = honeypot;
