const { Router } = require('express');
const controller = require('../Controllers/StudyGuide');
const v = require('../Validators/studyGuide');
const { verifyJWT, optionalAuth, requirePermission, validate } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

/** Guía de estudio: lectura pública; tips y recursos se editan con study_guides.update. */
const router = Router();
const editor = requirePermission(P.STUDY_GUIDES_UPDATE);

// Literales antes de '/:idOrCode'
router.post('/subjects/:subjectId/resources', verifyJWT, editor, validate(v.createResource), controller.createResource);
router.patch('/resources/:resourceId', verifyJWT, editor, validate(v.updateResource), controller.updateResource);
router.delete('/resources/:resourceId', verifyJWT, editor, validate(v.deleteResource), controller.deleteResource);
router.patch('/semester-tips/:tipId', verifyJWT, editor, validate(v.updateSemesterTip), controller.updateSemesterTip);
router.delete('/semester-tips/:tipId', verifyJWT, editor, validate(v.deleteSemesterTip), controller.deleteSemesterTip);

router.get('/:idOrCode', optionalAuth, validate(v.guide), controller.guide);
router.post('/:id/semester-tips', verifyJWT, editor, validate(v.createSemesterTip), controller.createSemesterTip);

module.exports = router;
