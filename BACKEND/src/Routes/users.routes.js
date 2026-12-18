const { Router } = require('express');
const controller = require('../Controllers/User');
const v = require('../Validators/user');
const { verifyJWT, requirePermission, validate } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();
router.use(verifyJWT);

router.get('/', requirePermission(P.USERS_READ), validate(v.list), controller.findAll);
router.get('/:id', requirePermission(P.USERS_READ), validate(v.byId), controller.findById);
router.post('/', requirePermission(P.USERS_CREATE), validate(v.create), controller.create);
router.patch('/:id', requirePermission(P.USERS_UPDATE), validate(v.update), controller.update);
router.delete('/:id', requirePermission(P.USERS_DELETE), validate(v.byId), controller.remove);

module.exports = router;
