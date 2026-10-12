const repository = require('../../Repositories/RolPermiso');

const update = async (req, res, next) => {
  // #swagger.tags = ['RolPermiso']
  // #swagger.summary = 'Actualizar asignación rol-permiso'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { rol_id: 1, permiso_id: 1, id_empresa: 1 } } } } */
  // #swagger.responses[200] = { description: 'Asignación actualizada' }
  // #swagger.responses[404] = { description: 'No encontrada' }
  try {
    const data = await repository.update(req.params.id, req.body);
    if (!data) return res.status(404).json({ message: 'Registro no encontrado' });
    res.json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = update;
