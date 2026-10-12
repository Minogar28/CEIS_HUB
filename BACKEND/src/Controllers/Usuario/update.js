const repository = require('../../Repositories/Usuario');

const update = async (req, res, next) => {
  // #swagger.tags = ['Usuario']
  // #swagger.summary = 'Actualizar usuario'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { nombre_usuario: 'jperez', email: 'jperez@mail.com', password_hash: 'hash', nombres: 'Juan', apellidos: 'Pérez', tipo_identificacion: 'CC', numero_identificacion: '123456', telefono: '3001234567', id_empresa: 1 } } } } */
  // #swagger.responses[200] = { description: 'Usuario actualizado' }
  // #swagger.responses[404] = { description: 'No encontrado' }
  try {
    const data = await repository.update(req.params.id, req.body);
    if (!data) return res.status(404).json({ message: 'Registro no encontrado' });
    res.json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = update;
