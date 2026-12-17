const { Router } = require('express');

/** Punto único de montaje: cada módulo declara sus rutas en su propio archivo. */
const router = Router();

router.get('/health', (req, res) => {
  // #swagger.tags = ['Health']
  res.json({ status: 'ok' });
});

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./users.routes'));
router.use('/roles', require('./roles.routes'));
router.use('/ceis', require('./ceis.routes'));
router.use('/seedbeds', require('./seedbeds.routes'));
router.use('/documents', require('./documents.routes'));
router.use('/news', require('./news.routes'));
router.use('/events', require('./events.routes'));
router.use('/contact', require('./contact.routes'));
router.use('/dashboard', require('./dashboard.routes'));

module.exports = router;
