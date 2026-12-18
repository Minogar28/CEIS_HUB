const service = require('../../Services/BoardMember');

const findAll = async (req, res) => {
  // #swagger.tags = ['Junta Directiva']
  // #swagger.summary = 'Integrantes de un periodo (público: solo activos del periodo vigente)'
  res.json(await service.list(req.valid.query, req.user));
};

const findById = async (req, res) => {
  // #swagger.tags = ['Junta Directiva']
  // #swagger.summary = 'Detalle de un integrante'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.get(req.valid.params.id, req.user));
};

const create = async (req, res) => {
  // #swagger.tags = ['Junta Directiva']
  // #swagger.summary = 'Crear integrante'
  // #swagger.security = [{ bearerAuth: [] }]
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { name: 'Manuel Amell', role: 'Presidente', semester: 7, email: 'mamellg@unicartagena.edu.co', bio: '...', isExecutive: true } } } } */
  res.status(201).json(await service.create(req.valid.body, req.user));
};

const update = async (req, res) => {
  // #swagger.tags = ['Junta Directiva']
  // #swagger.summary = 'Editar integrante'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.update(req.valid.params.id, req.valid.body, req.user));
};

const remove = async (req, res) => {
  // #swagger.tags = ['Junta Directiva']
  // #swagger.summary = 'Eliminar integrante'
  // #swagger.security = [{ bearerAuth: [] }]
  await service.remove(req.valid.params.id, req.user);
  res.status(204).end();
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
