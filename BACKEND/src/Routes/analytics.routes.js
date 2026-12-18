const { Router } = require('express');
const controller = require('../Controllers/Analytics');
const v = require('../Validators/analytics');
const { verifyJWT, optionalAuth, requirePermission, validate, backgroundLimiter } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();
router.post('/views', backgroundLimiter, optionalAuth, validate(v.recordView), controller.recordView);
router.get('/summary', verifyJWT, requirePermission(P.ANALYTICS_READ), validate(v.summary), controller.summary);

module.exports = router;
