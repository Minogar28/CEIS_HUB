const service = require('../../Services/Curriculum');
const { contentDisposition } = require('../../Shared/files');

const findAll = async (req, res) => {
  // #swagger.tags = ['Pensum']
  // #swagger.summary = 'Pensums (vigentes primero) con número de asignaturas y créditos'
  res.json(await service.list(req.valid.query, req.user));
};

const findOne = async (req, res) => {
  // #swagger.tags = ['Pensum']
  // #swagger.summary = 'Pensum por id o código, con sus asignaturas'
  res.json(await service.get(req.valid.params.idOrCode, req.user));
};

const create = async (req, res) => {
  // #swagger.tags = ['Pensum']
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.create(req.valid.body, req.user));
};

const update = async (req, res) => {
  // #swagger.tags = ['Pensum']
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.update(req.valid.params.id, req.valid.body, req.user));
};

const remove = async (req, res) => {
  // #swagger.tags = ['Pensum']
  // #swagger.security = [{ bearerAuth: [] }]
  await service.remove(req.valid.params.id, req.user);
  res.status(204).end();
};

const createSubject = async (req, res) => {
  // #swagger.tags = ['Pensum']
  // #swagger.summary = 'Añadir asignatura (devuelve el pensum actualizado)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.createSubject(req.valid.params.id, req.valid.body, req.user));
};

const updateSubject = async (req, res) => {
  // #swagger.tags = ['Pensum']
  // #swagger.security = [{ bearerAuth: [] }]
  const { id, subjectId } = req.valid.params;
  res.json(await service.updateSubject(id, subjectId, req.valid.body, req.user));
};

const deleteSubject = async (req, res) => {
  // #swagger.tags = ['Pensum']
  // #swagger.security = [{ bearerAuth: [] }]
  const { id, subjectId } = req.valid.params;
  res.json(await service.deleteSubject(id, subjectId, req.user));
};

const importSubjects = async (req, res) => {
  // #swagger.tags = ['Pensum']
  // #swagger.summary = 'Importar asignaturas desde Excel (multipart: file, mode=merge|replace). Todo o nada; 422 IMPORT_INVALID con details.errors por fila'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.importSubjects(req.valid.params.id, req.file, req.valid.body, req.user));
};

const sendTemplate = async (res, id, user) => {
  const { buffer, name } = await service.template(id, user);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', contentDisposition('attachment', name));
  res.send(Buffer.from(buffer));
};

const template = async (req, res) => {
  // #swagger.tags = ['Pensum']
  // #swagger.summary = 'Plantilla de Excel vacía'
  // #swagger.security = [{ bearerAuth: [] }]
  await sendTemplate(res, null, req.user);
};

const exportSubjects = async (req, res) => {
  // #swagger.tags = ['Pensum']
  // #swagger.summary = 'Asignaturas del pensum en la plantilla de Excel (para editar y reimportar)'
  // #swagger.security = [{ bearerAuth: [] }]
  await sendTemplate(res, req.valid.params.id, req.user);
};

const guide = async (req, res) => {
  // #swagger.tags = ['Pensum']
  // #swagger.summary = 'Guía de estudio: tips por semestre y recursos agrupados por asignatura'
  res.json(await service.guide(req.valid.params.idOrCode, req.valid.query, req.user));
};

const createResource = async (req, res) => {
  // #swagger.tags = ['Pensum']
  // #swagger.summary = 'Añadir un recurso de estudio a una asignatura'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.createResource(req.valid.params.subjectId, req.valid.body, req.user));
};

const updateResource = async (req, res) => {
  // #swagger.tags = ['Pensum']
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.updateResource(req.valid.params.resourceId, req.valid.body, req.user));
};

const deleteResource = async (req, res) => {
  // #swagger.tags = ['Pensum']
  // #swagger.security = [{ bearerAuth: [] }]
  await service.deleteResource(req.valid.params.resourceId, req.user);
  res.status(204).end();
};

const createSemesterTip = async (req, res) => {
  // #swagger.tags = ['Pensum']
  // #swagger.summary = 'Añadir un tip o recurso general a un semestre del pensum'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.createSemesterTip(req.valid.params.id, req.valid.body, req.user));
};

const updateSemesterTip = async (req, res) => {
  // #swagger.tags = ['Pensum']
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.updateSemesterTip(req.valid.params.tipId, req.valid.body, req.user));
};

const deleteSemesterTip = async (req, res) => {
  // #swagger.tags = ['Pensum']
  // #swagger.security = [{ bearerAuth: [] }]
  await service.deleteSemesterTip(req.valid.params.tipId, req.user);
  res.status(204).end();
};

module.exports = { findAll, findOne, create, update, remove, createSubject, updateSubject, deleteSubject, importSubjects, template, exportSubjects, guide, createResource, updateResource, deleteResource, createSemesterTip, updateSemesterTip, deleteSemesterTip };
