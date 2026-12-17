const service = require('../../Services/User');

module.exports = async (req, res) => {
  // #swagger.tags = ['Users']
  // #swagger.summary = 'Crear usuario (roleIds requiere users.assign_roles)'
  // #swagger.security = [{ bearerAuth: [] }]
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { firstName: 'Juan', lastName: 'Pérez', email: 'jperez@unicartagena.edu.co', studentCode: '0222010001', semester: 3, roleIds: ['3'], status: 'active' } } } } */
  res.status(201).json(await service.create(req.valid.body, req.user));
};
