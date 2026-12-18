const { Router } = require('express');
const controller = require('../Controllers/Audit');
const v = require('../Validators/audit');
const { verifyJWT, requirePermission, validate } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();
router.use(verifyJWT, requirePermission(P.AUDIT_READ));
router.get('/', validate(v.list), controller.findAll);
router.get('/entities', controller.entities);

module.exports = router;
