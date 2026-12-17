/** 'Docente Tutor' -> 'docente-tutor'. Misma regla que FRONTEND/src/helpers/utils.ts. */
const slugify = (value = '') =>
  String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

module.exports = slugify;
