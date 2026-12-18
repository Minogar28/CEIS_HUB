const { Router } = require('express');
const controller = require('../Controllers/BoardMember');
const periods = require('../Controllers/BoardPeriod');
const representatives = require('../Controllers/SemesterRepresentative');
const v = require('../Validators/boardMember');
const { verifyJWT, optionalAuth, requirePermission, validate } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();

// Periodos de la junta directiva
router.get('/board-periods', verifyJWT, requirePermission(P.CEIS_MEMBERS_READ), periods.findAll);
router.get('/board-periods/current', optionalAuth, periods.current);
router.post('/board-periods', verifyJWT, requirePermission(P.CEIS_MEMBERS_CREATE), validate(v.createPeriod), periods.create);
router.patch('/board-periods/:id', verifyJWT, requirePermission(P.CEIS_MEMBERS_UPDATE), validate(v.updatePeriod), periods.update);
router.delete('/board-periods/:id', verifyJWT, requirePermission(P.CEIS_MEMBERS_DELETE), validate(v.byId), periods.remove);

// Integrantes
router.get('/board-members', optionalAuth, validate(v.list), controller.findAll);
router.get('/board-members/:id', verifyJWT, requirePermission(P.CEIS_MEMBERS_READ), validate(v.byId), controller.findById);
router.post('/board-members', verifyJWT, requirePermission(P.CEIS_MEMBERS_CREATE), validate(v.create), controller.create);
router.patch('/board-members/:id', verifyJWT, requirePermission(P.CEIS_MEMBERS_UPDATE), validate(v.update), controller.update);
router.delete('/board-members/:id', verifyJWT, requirePermission(P.CEIS_MEMBERS_DELETE), validate(v.byId), controller.remove);

// Representantes por semestre (1-10, jornada diurna o nocturna)
router.get('/semester-representatives', optionalAuth, validate(v.list), representatives.findAll);
router.post('/semester-representatives', verifyJWT, requirePermission(P.CEIS_MEMBERS_CREATE), validate(v.createRepresentative), representatives.create);
router.patch('/semester-representatives/:id', verifyJWT, requirePermission(P.CEIS_MEMBERS_UPDATE), validate(v.updateRepresentative), representatives.update);
router.delete('/semester-representatives/:id', verifyJWT, requirePermission(P.CEIS_MEMBERS_DELETE), validate(v.byId), representatives.remove);

module.exports = router;
