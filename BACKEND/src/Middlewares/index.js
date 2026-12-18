const { verifyJWT, optionalAuth } = require('./verifyJWT');
const { requirePermission, requireAnyPermission } = require('./requirePermission');
const validate = require('./validate');
const honeypot = require('./honeypot');
const { verifyOrigin } = require('./verifyOrigin');
const { publicWriteLimiter, backgroundLimiter, uploadLimiter, passwordLimiter, reactionLimiter } = require('./rateLimit');
const { singleFile } = require('./upload');
const { errorHandler, notFound } = require('./errorHandler');

module.exports = {
  verifyJWT,
  optionalAuth,
  requirePermission,
  requireAnyPermission,
  validate,
  honeypot,
  verifyOrigin,
  publicWriteLimiter,
  backgroundLimiter,
  uploadLimiter,
  passwordLimiter,
  reactionLimiter,
  singleFile,
  errorHandler,
  notFound,
};
