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

const getModules = async (req, res) => {
  // #swagger.tags = ['Sitio']
  // #swagger.summary = 'Textos, secciones visibles y orden de todas las páginas públicas'
  res.json(await service.getModules());
};

const updateModule = async (req, res) => {
  // #swagger.tags = ['Sitio']
  // #swagger.summary = 'Editar las secciones de una página pública (settings.update)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.updateModule(req.valid.params.module, req.valid.body.sections, req.user));
};

const resetModule = async (req, res) => {
  // #swagger.tags = ['Sitio']
  // #swagger.summary = 'Volver al contenido de fábrica de una página (settings.update)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.resetModule(req.valid.params.module, req.user));
};

const getMemories = async (req, res) => {
  // #swagger.tags = ['Sitio']
  // #swagger.summary = 'Fotos de "Recuerdos": eventos pasados y trabajo con los estudiantes'
  res.json(await service.getMemories());
};

const updateMemories = async (req, res) => {
  // #swagger.tags = ['Sitio']
  // #swagger.summary = 'Reemplazar las fotos de "Recuerdos" (settings.update)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.updateMemories(req.valid.body.photos, req.user));
};

const getMascot = async (req, res) => {
  // #swagger.tags = ['Sitio']
  // #swagger.summary = 'Animación del sitio: cuál se muestra y los GIF subidos'
  res.json(await service.getMascot());
};

const updateMascot = async (req, res) => {
  // #swagger.tags = ['Sitio']
  // #swagger.summary = 'Elegir la animación del sitio y sus GIF (settings.update)'
  // #swagger.security = [{ bearerAuth: [] }]
  res.json(await service.updateMascot(req.valid.body, req.user));
};

module.exports = { getFooter, updateFooter, getMascot, updateMascot, getMemories, updateMemories, getModules, updateModule, resetModule };
