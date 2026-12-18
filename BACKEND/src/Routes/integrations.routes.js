const { Router } = require('express');
const controller = require('../Controllers/GoogleIntegration');
const v = require('../Validators/integrations');
const { verifyJWT, requirePermission, requireAnyPermission, validate, uploadLimiter } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();
const admin = [verifyJWT, requirePermission(P.SETTINGS_UPDATE)];

// La abre el navegador al volver de Google: sin sesión propia, la protege el state firmado + cookie
router.get('/google/callback', validate(v.callback), controller.callback);

router.get('/google', ...admin, controller.status);
router.put('/google', ...admin, validate(v.update), controller.update);
router.post('/google/connect', ...admin, controller.connect);
router.post('/google/sync', ...admin, uploadLimiter, controller.sync);
router.delete('/google', ...admin, controller.disconnect);

router.get('/google/folders', verifyJWT, requireAnyPermission(P.DOCUMENTS_UPLOAD, P.FORMS_PUBLISH), controller.folders);
router.get('/google/files', verifyJWT, requirePermission(P.DOCUMENTS_READ), validate(v.files), controller.files);
router.post('/google/documents', verifyJWT, requirePermission(P.DOCUMENTS_UPLOAD), uploadLimiter, validate(v.createDocument), controller.createDocument);

module.exports = router;
