const repository = require('../../Repositories/Rol');

const remove = async (req, res, next) => {
  // #swagger.tags = ['Rol']
  // #swagger.summary = 'Desactivar rol (borrado lógico)'
  // #swagger.responses[200] = { description: 'Rol desactivado' }
  // #swagger.responses[404] = { description: 'No encontrado' }
  try {
    const data = await repository.remove(req.params.id);
    if (!data) return res.status(404).json({ message: 'Registro no encontrado' });
    res.json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = remove;
