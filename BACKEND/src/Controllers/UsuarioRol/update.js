const repository = require('../../Repositories/UsuarioRol');

const update = async (req, res, next) => {
  // #swagger.tags = ['UsuarioRol']
  // #swagger.summary = 'Actualizar asignación usuario-rol'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { usuario_id: 1, rol_id: 1, asignado_por: 1, id_empresa: 1 } } } } */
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
