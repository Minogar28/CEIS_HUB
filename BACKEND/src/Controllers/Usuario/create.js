const repository = require('../../Repositories/Usuario');

const create = async (req, res, next) => {
  // #swagger.tags = ['Usuario']
  // #swagger.summary = 'Crear usuario'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { nombre_usuario: 'jperez', email: 'jperez@mail.com', password_hash: 'hash', nombres: 'Juan', apellidos: 'Pérez', tipo_identificacion: 'CC', numero_identificacion: '123456', telefono: '3001234567', id_empresa: 1 } } } } */
  // #swagger.responses[201] = { description: 'Usuario creado' }
  try {
    const data = await repository.create(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = create;
