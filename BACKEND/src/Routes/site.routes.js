const { Router } = require('express');
const controller = require('../Controllers/SiteSetting');
const v = require('../Validators/siteSetting');
const { verifyJWT, requirePermission, validate } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();
const canEdit = [verifyJWT, requirePermission(P.SETTINGS_UPDATE)];

router.get('/footer', controller.getFooter);
router.put('/footer', canEdit, validate(v.updateFooter), controller.updateFooter);

router.get('/memories', controller.getMemories);
router.put('/memories', canEdit, validate(v.updateMemories), controller.updateMemories);

router.get('/modules', controller.getModules);
router.put('/modules/:module', canEdit, validate(v.updateModule), controller.updateModule);
router.delete('/modules/:module', canEdit, validate(v.resetModule), controller.resetModule);

module.exports = router;
