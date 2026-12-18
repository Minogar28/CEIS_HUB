const normalize = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const SUBJECT_CODE = /^[A-Za-z0-9-]{2,20}$/;

// Las áreas de conocimiento están en el catálogo (institucional.catalogos, tipo curriculum_areas)
module.exports = { normalize, SUBJECT_CODE };
