const { Router } = require('express');
const controller = require('../Controllers/Role');
const permissionController = require('../Controllers/Permission');
const v = require('../Validators/role');
const { verifyJWT, requirePermission, requireAnyPermission, validate } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();
router.use(verifyJWT);

// '/all' y '/permissions' antes de '/:id'
router.get('/all', requireAnyPermission(P.ROLES_READ, P.USERS_READ), controller.findAllUnpaginated);
router.get('/permissions', requirePermission(P.ROLES_READ), permissionController.findAll);
router.get('/', requirePermission(P.ROLES_READ), validate(v.list), controller.findAll);
router.get('/:id', requirePermission(P.ROLES_READ), validate(v.byId), controller.findById);
router.post('/', requirePermission(P.ROLES_CREATE), validate(v.create), controller.create);
router.patch('/:id', requirePermission(P.ROLES_UPDATE), validate(v.update), controller.update);
router.delete('/:id', requirePermission(P.ROLES_DELETE), validate(v.byId), controller.remove);

module.exports = router;
