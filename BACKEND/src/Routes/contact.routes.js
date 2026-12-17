const { Router } = require('express');
const controller = require('../Controllers/Contact');
const { contact: v } = require('../Validators/content');
const { verifyJWT, requirePermission, validate, honeypot, publicWriteLimiter } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();
router.post('/', publicWriteLimiter, honeypot, validate(v.submit), controller.submit);
router.get('/messages', verifyJWT, requirePermission(P.CONTACT_READ), validate(v.list), controller.findAll);
router.patch('/messages/:id', verifyJWT, requirePermission(P.CONTACT_UPDATE), validate(v.update), controller.update);

module.exports = router;
