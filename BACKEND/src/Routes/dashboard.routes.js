const { Router } = require('express');
const controller = require('../Controllers/Dashboard');
const { verifyJWT } = require('../Middlewares');

const router = Router();
router.get('/stats', verifyJWT, controller.stats);

module.exports = router;
