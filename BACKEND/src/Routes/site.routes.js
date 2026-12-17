const { Router } = require('express');
const controller = require('../Controllers/SiteSetting');
const v = require('../Validators/siteSetting');
const { verifyJWT, requirePermission, validate } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();
router.get('/footer', controller.getFooter);
router.put('/footer', verifyJWT, requirePermission(P.SETTINGS_UPDATE), validate(v.updateFooter), controller.updateFooter);

module.exports = router;
