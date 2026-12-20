const service = require('../../Services/Seedbed');

const findAll = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Listar semilleros (público, paginado). Filtros: researchLine, status, search'
  res.json(await service.list(req.valid.query, req.user));
};

const findOne = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Detalle de un semillero por id o slug (público)'
  res.json(await service.get(req.valid.params.idOrSlug, req.user));
};

const create = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Crear semillero (seedbeds.create)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.create(req.valid.body, req.user));
};

const update = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Editar semillero (seedbeds.update o tutor con seedbeds.manage_own)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.update(req.valid.params.id, req.valid.body, req.user));
};

const remove = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Eliminar semillero y todo lo asociado (seedbeds.delete)'
  // #swagger.security = [{ bearerAuth: [] }]
  await service.remove(req.valid.params.id, req.user);
  res.status(204).end();
};

// Applications

const applicationsFindAll = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Postulaciones (global o solo las del semillero del tutor). Filtros: seedbedId, status, shift'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.listApplications(req.valid.query, req.user));
};

const applicationsApply = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Postularse a un semillero (público)'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { applicantName: 'Ana Rodríguez', applicantEmail: 'arodriguez@unicartagena.edu.co', studentCode: '0222010145', semester: 2, shift: 'day', motivation: 'Me interesa investigar en calidad de software porque...' } } } } */
  res.status(201).json(await service.apply(req.valid.params.id, req.valid.body));
};

const applicationsReview = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Aprobar o rechazar una postulación'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.reviewApplication(req.valid.params.id, req.valid.body, req.user));
};

// Members

const membersAdd = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Añadir integrante (devuelve el semillero)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.addMember(req.valid.params.id, req.valid.body, req.user));
};

const membersRemove = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Quitar integrante (devuelve el semillero)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.removeMember(req.valid.params.id, req.valid.params.memberId, req.user));
};

// Projects

const projectsCreate = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Crear proyecto (devuelve el semillero)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.createProject(req.valid.params.id, req.valid.body, req.user));
};

const projectsUpdate = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Editar proyecto (devuelve el semillero)'
  // #swagger.security = [{ bearerAuth: [] }]
  const { id, projectId } = req.valid.params;
  res.json(await service.updateProject(id, projectId, req.valid.body, req.user));
};

const projectsRemove = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Eliminar proyecto (devuelve el semillero)'
  // #swagger.security = [{ bearerAuth: [] }]
  const { id, projectId } = req.valid.params;
  res.json(await service.deleteProject(id, projectId, req.user));
};

module.exports = {
  findAll,
  findOne,
  create,
  update,
  remove,
  applications: { findAll: applicationsFindAll, apply: applicationsApply, review: applicationsReview },
  members: { add: membersAdd, remove: membersRemove },
  projects: { create: projectsCreate, update: projectsUpdate, remove: projectsRemove },
};
