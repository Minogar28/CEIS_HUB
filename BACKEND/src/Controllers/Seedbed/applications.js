const service = require('../../Services/Seedbed');

const findAll = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Postulaciones (global o solo las del semillero del tutor)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.listApplications(req.valid.query, req.user));
};

const apply = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Postularse a un semillero (público)'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { applicantName: 'Ana Rodríguez', applicantEmail: 'arodriguez@unicartagena.edu.co', studentCode: '0222010145', semester: 2, motivation: 'Me interesa investigar en calidad de software porque...' } } } } */
  res.status(201).json(await service.apply(req.valid.params.id, req.valid.body));
};

const review = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Aprobar o rechazar una postulación'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.reviewApplication(req.valid.params.id, req.valid.body, req.user));
};

module.exports = { findAll, apply, review };
