/** Áreas de conocimiento — mismas claves y etiquetas que FRONTEND/src/data/curriculum.ts (AREA_FILTERS). */
const AREAS = Object.freeze({
  software: 'Ing. de Software y Programación',
  math: 'Matemáticas y Ciencias Básicas',
  networks: 'Redes, Arquitectura y Hardware',
  data: 'Sistemas de Información y Datos',
  humanities: 'Gestión y Humanidades',
});
const AREA_KEYS = Object.keys(AREAS);

const normalize = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

/** Acepta la clave (`math`) o la etiqueta, con o sin tildes (`Matemáticas y ciencias básicas`). */
const resolveArea = (value) => {
  const needle = normalize(value);
  if (!needle) return null;
  return AREA_KEYS.find((key) => key === needle || normalize(AREAS[key]) === needle) || null;
};

const SUBJECT_CODE = /^[A-Za-z0-9-]{2,20}$/;

module.exports = { AREAS, AREA_KEYS, resolveArea, normalize, SUBJECT_CODE };
