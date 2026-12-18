const { Router } = require('express');
const controller = require('../Controllers/Catalog');
const v = require('../Validators/catalog');
const { verifyJWT, optionalAuth, requirePermission, validate } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();
const canEdit = [verifyJWT, requirePermission(P.SETTINGS_UPDATE)];

// Público: los formularios y filtros del sitio y del panel leen de aquí
router.get('/', optionalAuth, controller.listAll);
router.get('/:type', verifyJWT, requirePermission(P.SETTINGS_READ), validate(v.list), controller.list);
router.post('/:type', canEdit, validate(v.create), controller.create);
router.patch('/:type/:id', canEdit, validate(v.update), controller.update);
router.delete('/:type/:id', canEdit, validate(v.remove), controller.remove);

module.exports = router;
