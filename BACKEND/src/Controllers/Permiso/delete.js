const repository = require('../../Repositories/Permiso');

const remove = async (req, res, next) => {
  // #swagger.tags = ['Permiso']
  // #swagger.summary = 'Desactivar permiso (borrado lógico)'
  // #swagger.responses[200] = { description: 'Permiso desactivado' }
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
