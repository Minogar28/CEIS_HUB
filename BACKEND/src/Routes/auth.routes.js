const { Router } = require('express');
const controller = require('../Controllers/Auth');
const profile = require('../Controllers/Profile');
const v = require('../Validators/auth');
const { verifyJWT, validate, honeypot, verifyOrigin, loginLimiter, registerLimiter, accountRecoveryLimiter, backgroundLimiter, uploadLimiter, passwordLimiter, singleFile } = require('../Middlewares');

const router = Router();

router.post('/login', loginLimiter, validate(v.login), controller.login);
router.post('/register', registerLimiter, honeypot, validate(v.register), controller.register);
router.post('/verify-email', accountRecoveryLimiter, validate(v.verifyEmail), controller.verifyEmail);
router.post('/refresh', backgroundLimiter, verifyOrigin, controller.refresh);
router.post('/logout', backgroundLimiter, verifyOrigin, controller.logout);
router.get('/me', verifyJWT, controller.me);
router.patch('/me', verifyJWT, validate(v.updateProfile), profile.update);
router.post('/me/password', verifyJWT, passwordLimiter, validate(v.changePassword), controller.changePassword);
router.post('/me/avatar', verifyJWT, uploadLimiter, singleFile, profile.setAvatar);
router.delete('/me/avatar', verifyJWT, profile.removeAvatar);
router.post('/forgot-password', accountRecoveryLimiter, validate(v.forgotPassword), controller.forgotPassword);
router.post('/reset-password', accountRecoveryLimiter, validate(v.resetPassword), controller.resetPassword);

module.exports = router;
