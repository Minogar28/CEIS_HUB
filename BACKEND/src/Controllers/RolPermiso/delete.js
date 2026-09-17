const repository = require('../../Repositories/RolPermiso');

const remove = async (req, res, next) => {
  // #swagger.tags = ['RolPermiso']
  // #swagger.summary = 'Desactivar asignación rol-permiso'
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
