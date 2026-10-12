const repository = require('../../Repositories/Modulo');

const update = async (req, res, next) => {
  // #swagger.tags = ['Modulo']
  // #swagger.summary = 'Actualizar módulo'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { nombre_modulo: 'Seguridad', parent_id: null, tipo: 'parent', ruta: '/seguridad', icono: 'fa-lock', orden: 1, id_empresa: 1 } } } } */
  // #swagger.responses[200] = { description: 'Módulo actualizado' }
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
