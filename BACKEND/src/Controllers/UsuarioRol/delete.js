const repository = require('../../Repositories/UsuarioRol');

const remove = async (req, res, next) => {
  // #swagger.tags = ['UsuarioRol']
  // #swagger.summary = 'Desactivar asignación usuario-rol'
  // #swagger.responses[200] = { description: 'Asignación desactivada' }
  // #swagger.responses[404] = { description: 'No encontrada' }
  try {
    const data = await repository.remove(req.params.id);
    if (!data) return res.status(404).json({ message: 'Registro no encontrado' });
    res.json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = remove;
