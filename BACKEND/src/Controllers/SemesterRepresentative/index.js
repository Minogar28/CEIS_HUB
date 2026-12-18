const service = require('../../Services/SemesterRepresentative');

const findAll = async (req, res) => {
  // #swagger.tags = ['Junta Directiva']
  // #swagger.summary = 'Representantes por semestre y jornada (público: activos del periodo vigente)'
  res.json(await service.list(req.valid.query, req.user));
};

const create = async (req, res) => {
  // #swagger.tags = ['Junta Directiva']
  // #swagger.summary = 'Registrar un representante de semestre (crea su cuenta Miembro CEIS)'
  // #swagger.security = [{ bearerAuth: [] }]
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { semester: 3, shift: 'night', name: 'Ana Pérez', photo: '/api/files/12' } } } } */
  res.status(201).json(await service.create(req.valid.body, req.user));
};

const update = async (req, res) => {
  // #swagger.tags = ['Junta Directiva']
  // #swagger.summary = 'Editar un representante de semestre'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.update(req.valid.params.id, req.valid.body, req.user));
};

const remove = async (req, res) => {
  // #swagger.tags = ['Junta Directiva']
  // #swagger.summary = 'Eliminar un representante de semestre'
  // #swagger.security = [{ bearerAuth: [] }]
  await service.remove(req.valid.params.id, req.user);
  res.status(204).end();
};

module.exports = { findAll, create, update, remove };
