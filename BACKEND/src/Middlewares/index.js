const { verifyJWT, optionalAuth } = require('./verifyJWT');
const { requirePermission, requireAnyPermission } = require('./requirePermission');
const validate = require('./validate');
const honeypot = require('./honeypot');
const { publicWriteLimiter } = require('./rateLimit');
const { singleFile } = require('./upload');
const { errorHandler, notFound } = require('./errorHandler');

module.exports = {
  verifyJWT,
  optionalAuth,
  requirePermission,
  requireAnyPermission,
  validate,
  honeypot,
  publicWriteLimiter,
  singleFile,
  errorHandler,
  notFound,
};
