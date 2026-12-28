const { Router } = require('express');
const controller = require('../Controllers/SiteSetting');
const v = require('../Validators/siteSetting');
const { verifyJWT, requirePermission, requireAnyPermission, validate } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();
const canEdit = [verifyJWT, requirePermission(P.SETTINGS_UPDATE)];
/** Cada módulo con editor propio en el panel admite también su permiso (la guía de estudio). */
const MODULE_EDITORS = { studyguide: P.STUDY_GUIDES_UPDATE };
const moduleEditor = (req, res, next) =>
  requireAnyPermission(P.SETTINGS_UPDATE, ...[MODULE_EDITORS[req.params.module]].filter(Boolean))(req, res, next);
moduleEditor.permissions = { mode: 'any', keys: [P.SETTINGS_UPDATE, `${P.STUDY_GUIDES_UPDATE} (solo el módulo studyguide)`] };
const canEditModule = [verifyJWT, moduleEditor];

router.get('/footer', controller.getFooter);
router.put('/footer', canEdit, validate(v.updateFooter), controller.updateFooter);

router.get('/memories', controller.getMemories);
router.put('/memories', canEdit, validate(v.updateMemories), controller.updateMemories);

router.get('/mascot', controller.getMascot);
router.put('/mascot', canEdit, validate(v.updateMascot), controller.updateMascot);

router.get('/modules', controller.getModules);
router.put('/modules/:module', canEditModule, validate(v.updateModule), controller.updateModule);
router.delete('/modules/:module', canEditModule, validate(v.resetModule), controller.resetModule);

module.exports = router;
