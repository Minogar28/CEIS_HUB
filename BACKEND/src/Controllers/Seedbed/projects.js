const service = require('../../Services/Seedbed');

const create = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Crear proyecto (devuelve el semillero)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.status(201).json(await service.createProject(req.valid.params.id, req.valid.body, req.user));
};

const update = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Editar proyecto (devuelve el semillero)'
  // #swagger.security = [{ bearerAuth: [] }]
  const { id, projectId } = req.valid.params;
  res.json(await service.updateProject(id, projectId, req.valid.body, req.user));
};

const remove = async (req, res) => {
  // #swagger.tags = ['Semilleros']
  // #swagger.summary = 'Eliminar proyecto (devuelve el semillero)'
  // #swagger.security = [{ bearerAuth: [] }]
  const { id, projectId } = req.valid.params;
  res.json(await service.deleteProject(id, projectId, req.user));
};

module.exports = { create, update, remove };
