const { Router } = require('express');
const controller = require('../Controllers/Seedbed');
const v = require('../Validators/seedbed');
const {
  verifyJWT,
  optionalAuth,
  requirePermission,
  requireAnyPermission,
  validate,
  honeypot,
  publicWriteLimiter,
} = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();
const manage = requireAnyPermission(P.SEEDBEDS_UPDATE, P.SEEDBEDS_MANAGE_OWN);

// Literales ANTES de '/:idOrSlug' para que no se interpreten como parámetro
router.get('/applications', verifyJWT, requireAnyPermission(P.SEEDBEDS_MANAGE_APPLICATIONS, P.SEEDBEDS_MANAGE_OWN), validate(v.listApplications), controller.applications.findAll);
router.patch('/applications/:id', verifyJWT, requireAnyPermission(P.SEEDBEDS_MANAGE_APPLICATIONS, P.SEEDBEDS_MANAGE_OWN), validate(v.review), controller.applications.review);

router.get('/', optionalAuth, validate(v.list), controller.findAll);
router.get('/:idOrSlug', optionalAuth, validate(v.get), controller.findOne);
router.post('/', verifyJWT, requirePermission(P.SEEDBEDS_CREATE), validate(v.create), controller.create);
router.patch('/:id', verifyJWT, manage, validate(v.update), controller.update);
router.delete('/:id', verifyJWT, requirePermission(P.SEEDBEDS_DELETE), validate(v.byId), controller.remove);

router.post('/:id/applications', publicWriteLimiter, honeypot, validate(v.apply), controller.applications.apply);

router.post('/:id/members', verifyJWT, manage, validate(v.addMember), controller.members.add);
router.delete('/:id/members/:memberId', verifyJWT, manage, validate(v.removeMember), controller.members.remove);

router.post('/:id/projects', verifyJWT, manage, validate(v.createProject), controller.projects.create);
router.patch('/:id/projects/:projectId', verifyJWT, manage, validate(v.updateProject), controller.projects.update);
router.delete('/:id/projects/:projectId', verifyJWT, manage, validate(v.deleteProject), controller.projects.remove);

module.exports = router;
