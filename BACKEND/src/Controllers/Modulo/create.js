const repository = require('../../Repositories/Modulo');

const create = async (req, res, next) => {
  // #swagger.tags = ['Modulo']
  // #swagger.summary = 'Crear módulo'
  /* #swagger.requestBody = { required: true, content: { 'application/json': { example: { nombre_modulo: 'Seguridad', parent_id: null, tipo: 'parent', ruta: '/seguridad', icono: 'fa-lock', orden: 1, id_empresa: 1 } } } } */
  // #swagger.responses[201] = { description: 'Módulo creado' }
  try {
    const data = await repository.create(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = create;
