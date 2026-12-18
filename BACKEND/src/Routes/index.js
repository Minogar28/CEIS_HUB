const { Router } = require('express');
const config = require('../Config');

/** Punto único de montaje: cada módulo declara sus rutas en su propio archivo. */
const router = Router();

router.get('/health', (req, res) => {
  // #swagger.tags = ['Health']
  res.json({ status: 'ok', storage: config.storage.driver });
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
router.use('/files', require('./files.routes'));
router.use('/curricula', require('./curricula.routes'));
router.use('/study-guides', require('./study-guides.routes'));
router.use('/site', require('./site.routes'));
router.use('/catalogs', require('./catalogs.routes'));
router.use('/reactions', require('./reactions.routes'));
router.use('/integrations', require('./integrations.routes'));
router.use('/forms', require('./forms.routes'));
router.use('/dashboard', require('./dashboard.routes'));
router.use('/analytics', require('./analytics.routes'));
router.use('/audit', require('./audit.routes'));

module.exports = router;
