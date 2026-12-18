const { Router } = require('express');
const controller = require('../Controllers/Document');
const v = require('../Validators/document');
const { verifyJWT, requirePermission, validate, singleFile, uploadLimiter } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();

// Firmada: no lleva Authorization (se usa en <img>/<iframe>)
router.get('/:id/preview', validate(v.preview), controller.preview);
// Publicados a propósito (estatutos, reglamentos…): se ven en "Sobre el CEIS" sin sesión
router.get('/public', controller.listPublic);
router.get('/public/:id', validate(v.byId), controller.downloadPublic);

router.use(verifyJWT);
router.get('/', requirePermission(P.DOCUMENTS_READ), validate(v.list), controller.list);
router.get('/search', requirePermission(P.DOCUMENTS_READ), validate(v.search), controller.search);
router.post('/folders', requirePermission(P.DOCUMENTS_UPLOAD), validate(v.createFolder), controller.createFolder);
router.post('/upload', requirePermission(P.DOCUMENTS_UPLOAD), uploadLimiter, singleFile, validate(v.upload), controller.upload);
router.get('/:id', requirePermission(P.DOCUMENTS_READ), validate(v.byId), controller.findById);
router.get('/:id/download', requirePermission(P.DOCUMENTS_READ), validate(v.byId), controller.download);
router.patch('/:id', requirePermission(P.DOCUMENTS_UPDATE), validate(v.update), controller.update);
router.delete('/:id', requirePermission(P.DOCUMENTS_DELETE), validate(v.byId), controller.remove);

module.exports = router;
