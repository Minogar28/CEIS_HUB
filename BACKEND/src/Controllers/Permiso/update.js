const repository = require('../../Repositories/Permiso');

const update = async (req, res, next) => {
  // #swagger.tags = ['Permiso']
  // #swagger.summary = 'Actualizar permiso'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/Permiso' } } } } */
  // #swagger.responses[200] = { description: 'Permiso actualizado' }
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
