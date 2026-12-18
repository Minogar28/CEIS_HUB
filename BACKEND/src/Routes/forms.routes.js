const { Router } = require('express');
const controller = require('../Controllers/Form');
const v = require('../Validators/forms');
const { verifyJWT, requirePermission, validate, uploadLimiter } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();
router.get('/public', controller.findPublic);
router.get('/', verifyJWT, requirePermission(P.FORMS_READ), validate(v.list), controller.findAll);
router.get('/:id', verifyJWT, requirePermission(P.FORMS_READ), validate(v.byId), controller.findOne);
router.post('/', verifyJWT, requirePermission(P.FORMS_CREATE), validate(v.create), controller.create);
router.patch('/:id', verifyJWT, requirePermission(P.FORMS_UPDATE), validate(v.update), controller.update);
router.delete('/:id', verifyJWT, requirePermission(P.FORMS_DELETE), validate(v.byId), controller.remove);
router.post('/:id/publish', verifyJWT, requirePermission(P.FORMS_PUBLISH), uploadLimiter, validate(v.byId), controller.publish);
router.post('/:id/close', verifyJWT, requirePermission(P.FORMS_PUBLISH), validate(v.byId), controller.close);
router.post('/:id/reopen', verifyJWT, requirePermission(P.FORMS_PUBLISH), validate(v.byId), controller.reopen);
router.post('/:id/responses/sync', verifyJWT, requirePermission(P.FORMS_READ), uploadLimiter, validate(v.byId), controller.syncResponses);

module.exports = router;
