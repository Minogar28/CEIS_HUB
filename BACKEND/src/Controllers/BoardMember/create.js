const service = require('../../Services/BoardMember');

module.exports = async (req, res) => {
  // #swagger.tags = ['Mesa Directiva']
  // #swagger.summary = 'Crear integrante'
  // #swagger.security = [{ bearerAuth: [] }]
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { name: 'Manuel Amell', role: 'Presidente', semester: 7, email: 'mamellg@unicartagena.edu.co', bio: '...', isExecutive: true } } } } */
  res.status(201).json(await service.create(req.valid.body, req.user));
};
