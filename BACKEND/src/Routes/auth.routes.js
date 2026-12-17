const { Router } = require('express');
const controller = require('../Controllers/Auth');
const v = require('../Validators/auth');
const { verifyJWT, validate, honeypot, publicWriteLimiter } = require('../Middlewares');

const router = Router();

router.post('/login', publicWriteLimiter, validate(v.login), controller.login);
router.post('/register', publicWriteLimiter, honeypot, validate(v.register), controller.register);
router.get('/me', verifyJWT, controller.me);
router.post('/forgot-password', publicWriteLimiter, validate(v.forgotPassword), controller.forgotPassword);
router.post('/reset-password', publicWriteLimiter, validate(v.resetPassword), controller.resetPassword);

module.exports = router;
