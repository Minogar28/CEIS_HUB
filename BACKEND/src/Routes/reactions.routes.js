const { Router } = require('express');
const controller = require('../Controllers/Reaction');
const v = require('../Validators/reaction');
const { verifyJWT, optionalAuth, validate, reactionLimiter } = require('../Middlewares');

const router = Router();
router.get('/:type', optionalAuth, validate(v.list), controller.list);
router.put('/:type/:id/like', verifyJWT, reactionLimiter, validate(v.like), controller.like);
router.put('/:type/:id/rating', verifyJWT, reactionLimiter, validate(v.rate), controller.rate);

module.exports = router;
