const repository = require('../../Repositories/Rol');

const update = async (req, res, next) => {
  // #swagger.tags = ['Rol']
  // #swagger.summary = 'Actualizar rol'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { nombre: 'Administrador', descripcion: 'Acceso total', id_empresa: 1 } } } } */
  // #swagger.responses[200] = { description: 'Rol actualizado' }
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
