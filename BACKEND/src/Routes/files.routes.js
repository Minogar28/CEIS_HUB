const { Router } = require('express');
const controller = require('../Controllers/MediaFile');
const v = require('../Validators/mediaFile');
const { verifyJWT, requireAnyPermission, validate, singleFile } = require('../Middlewares');
const { PERMISSIONS: P } = require('../Shared/permissions');

const router = Router();

/** Quien edita contenido con foto: noticias, eventos, semilleros o Mesa Directiva. */
const canUploadImages = requireAnyPermission(
  P.NEWS_CREATE,
  P.NEWS_UPDATE,
  P.EVENTS_CREATE,
  P.EVENTS_UPDATE,
  P.SEEDBEDS_CREATE,
  P.SEEDBEDS_UPDATE,
  P.SEEDBEDS_MANAGE_OWN,
  P.CEIS_MEMBERS_CREATE,
  P.CEIS_MEMBERS_UPDATE
);

router.get('/', validate(v.listAttachments), controller.listAttachments);
router.post('/images', verifyJWT, canUploadImages, singleFile, controller.uploadImage);
// El permiso fino (por tipo de registro y semillero) lo decide el service
router.post('/attachments', verifyJWT, singleFile, validate(v.uploadAttachment), controller.uploadAttachment);
router.get('/:id', validate(v.open), controller.open);
router.delete('/:id', verifyJWT, validate(v.byId), controller.removeAttachment);

module.exports = router;
