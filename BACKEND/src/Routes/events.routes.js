const { Router } = require('express');
const controller = require('../Controllers/Event');
const { events: v } = require('../Validators/content');
const { verifyJWT, optionalAuth, requirePermission, validate, honeypot, publicWriteLimiter } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();
router.get('/', optionalAuth, validate(v.list), controller.findAll);
router.get('/:id/registrations', verifyJWT, requirePermission(P.EVENTS_READ), validate(v.registrations), controller.registrations);
router.post('/:id/registrations', publicWriteLimiter, honeypot, validate(v.register), controller.register);
router.get('/:idOrSlug', optionalAuth, validate(v.get), controller.findOne);
router.post('/', verifyJWT, requirePermission(P.EVENTS_CREATE), validate(v.create), controller.create);
router.patch('/:id', verifyJWT, requirePermission(P.EVENTS_UPDATE), validate(v.update), controller.update);
router.delete('/:id', verifyJWT, requirePermission(P.EVENTS_DELETE), validate(v.byId), controller.remove);

module.exports = router;
