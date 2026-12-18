const service = require('../../Services/StudyGuide');

const guide = async (req, res) => {
  // #swagger.tags = ['Guía de estudio']
  // #swagger.summary = 'Guía de estudio: tips por semestre y recursos agrupados por asignatura'
  res.json(await service.guide(req.valid.params.idOrCode, req.valid.query, req.user));
};

const createResource = async (req, res) => {
  // #swagger.tags = ['Guía de estudio']
  // #swagger.summary = 'Añadir un recurso de estudio a una asignatura'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.createResource(req.valid.params.subjectId, req.valid.body, req.user));
};

const updateResource = async (req, res) => {
  // #swagger.tags = ['Guía de estudio']
  // #swagger.summary = 'Editar un recurso de estudio'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.updateResource(req.valid.params.resourceId, req.valid.body, req.user));
};

const deleteResource = async (req, res) => {
  // #swagger.tags = ['Guía de estudio']
  // #swagger.summary = 'Eliminar un recurso de estudio'
  // #swagger.security = [{ bearerAuth: [] }]
  await service.deleteResource(req.valid.params.resourceId, req.user);
  res.status(204).end();
};

const createSemesterTip = async (req, res) => {
  // #swagger.tags = ['Guía de estudio']
  // #swagger.summary = 'Añadir un tip o recurso general a un semestre del pensum'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.createSemesterTip(req.valid.params.id, req.valid.body, req.user));
};

const updateSemesterTip = async (req, res) => {
  // #swagger.tags = ['Guía de estudio']
  // #swagger.summary = 'Editar un tip de semestre'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.updateSemesterTip(req.valid.params.tipId, req.valid.body, req.user));
};

const deleteSemesterTip = async (req, res) => {
  // #swagger.tags = ['Guía de estudio']
  // #swagger.summary = 'Eliminar un tip de semestre'
  // #swagger.security = [{ bearerAuth: [] }]
  await service.deleteSemesterTip(req.valid.params.tipId, req.user);
  res.status(204).end();
};

module.exports = { guide, createResource, updateResource, deleteResource, createSemesterTip, updateSemesterTip, deleteSemesterTip };
