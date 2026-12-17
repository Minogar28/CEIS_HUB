const { Router } = require('express');
const controller = require('../Controllers/BoardMember');
const v = require('../Validators/boardMember');
const { verifyJWT, optionalAuth, requirePermission, validate } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();

router.get('/board-members', optionalAuth, controller.findAll);
router.get('/board-members/:id', verifyJWT, requirePermission(P.CEIS_MEMBERS_READ), validate(v.byId), controller.findById);
router.post('/board-members', verifyJWT, requirePermission(P.CEIS_MEMBERS_CREATE), validate(v.create), controller.create);
router.patch('/board-members/:id', verifyJWT, requirePermission(P.CEIS_MEMBERS_UPDATE), validate(v.update), controller.update);
router.delete('/board-members/:id', verifyJWT, requirePermission(P.CEIS_MEMBERS_DELETE), validate(v.byId), controller.remove);

module.exports = router;
