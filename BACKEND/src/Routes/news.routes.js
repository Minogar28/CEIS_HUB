const { Router } = require('express');
const controller = require('../Controllers/News');
const { news: v } = require('../Validators/content');
const { verifyJWT, optionalAuth, requirePermission, validate } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();
router.get('/', optionalAuth, validate(v.list), controller.findAll);
router.get('/:idOrSlug', optionalAuth, validate(v.get), controller.findOne);
router.post('/', verifyJWT, requirePermission(P.NEWS_CREATE), validate(v.create), controller.create);
router.patch('/:id', verifyJWT, requirePermission(P.NEWS_UPDATE), validate(v.update), controller.update);
router.delete('/:id', verifyJWT, requirePermission(P.NEWS_DELETE), validate(v.byId), controller.remove);

module.exports = router;
