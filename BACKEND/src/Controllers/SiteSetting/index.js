const service = require('../../Services/SiteSetting');

const getFooter = async (req, res) => {
  // #swagger.tags = ['Sitio']
  // #swagger.summary = 'Contenido del pie de página (descripción, dirección, columnas de enlaces, copyright)'
  res.json(await service.getFooter());
};

const updateFooter = async (req, res) => {
  // #swagger.tags = ['Sitio']
  // #swagger.summary = 'Editar el pie de página (settings.update)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.updateFooter(req.valid.body, req.user));
};

module.exports = { getFooter, updateFooter };
