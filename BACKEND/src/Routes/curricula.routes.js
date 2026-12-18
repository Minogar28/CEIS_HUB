const { Router } = require('express');
const controller = require('../Controllers/Curriculum');
const v = require('../Validators/curriculum');
const { verifyJWT, optionalAuth, requirePermission, requireAnyPermission, validate, singleFile, uploadLimiter } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();
const editors = requireAnyPermission(P.CURRICULA_CREATE, P.CURRICULA_UPDATE);

// Literales antes de '/:idOrCode'
router.get('/template', verifyJWT, editors, controller.template);

router.get('/', optionalAuth, validate(v.list), controller.findAll);
router.get('/:idOrCode', optionalAuth, validate(v.get), controller.findOne);
router.post('/', verifyJWT, requirePermission(P.CURRICULA_CREATE), validate(v.create), controller.create);
router.patch('/:id', verifyJWT, requirePermission(P.CURRICULA_UPDATE), validate(v.update), controller.update);
router.delete('/:id', verifyJWT, requirePermission(P.CURRICULA_DELETE), validate(v.byId), controller.remove);

router.get('/:id/export', verifyJWT, editors, validate(v.byId), controller.exportSubjects);
router.post('/:id/import', verifyJWT, requirePermission(P.CURRICULA_UPDATE), uploadLimiter, singleFile, validate(v.import), controller.importSubjects);
router.post('/:id/subjects', verifyJWT, requirePermission(P.CURRICULA_UPDATE), validate(v.createSubject), controller.createSubject);
router.patch('/:id/subjects/:subjectId', verifyJWT, requirePermission(P.CURRICULA_UPDATE), validate(v.updateSubject), controller.updateSubject);
router.delete('/:id/subjects/:subjectId', verifyJWT, requirePermission(P.CURRICULA_UPDATE), validate(v.deleteSubject), controller.deleteSubject);

// Guía de estudio: lectura pública, escritura con curricula.update
router.get('/:idOrCode/guide', optionalAuth, validate(v.guide), controller.guide);
router.post('/subjects/:subjectId/resources', verifyJWT, requirePermission(P.CURRICULA_UPDATE), validate(v.createResource), controller.createResource);
router.patch('/resources/:resourceId', verifyJWT, requirePermission(P.CURRICULA_UPDATE), validate(v.updateResource), controller.updateResource);
router.delete('/resources/:resourceId', verifyJWT, requirePermission(P.CURRICULA_UPDATE), validate(v.deleteResource), controller.deleteResource);
router.post('/:id/semester-tips', verifyJWT, requirePermission(P.CURRICULA_UPDATE), validate(v.createSemesterTip), controller.createSemesterTip);
router.patch('/semester-tips/:tipId', verifyJWT, requirePermission(P.CURRICULA_UPDATE), validate(v.updateSemesterTip), controller.updateSemesterTip);
router.delete('/semester-tips/:tipId', verifyJWT, requirePermission(P.CURRICULA_UPDATE), validate(v.deleteSemesterTip), controller.deleteSemesterTip);

module.exports = router;
