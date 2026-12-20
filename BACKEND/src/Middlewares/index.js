const { verifyJWT, optionalAuth } = require('./verifyJWT');
const { requirePermission, requireAnyPermission } = require('./requirePermission');
const validate = require('./validate');
const honeypot = require('./honeypot');
const { verifyOrigin } = require('./verifyOrigin');
const { loginLimiter, registerLimiter, accountRecoveryLimiter, contactLimiter, enrollmentLimiter, publicWriteLimiter, backgroundLimiter, uploadLimiter, passwordLimiter, reactionLimiter } = require('./rateLimit');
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
  loginLimiter,
  registerLimiter,
  accountRecoveryLimiter,
  contactLimiter,
  enrollmentLimiter,
  publicWriteLimiter,
  backgroundLimiter,
  uploadLimiter,
  passwordLimiter,
  reactionLimiter,
  singleFile,
  errorHandler,
  notFound,
};
