/** 'Docente Tutor' -> 'docente-tutor'. Misma regla que FRONTEND/src/helpers/utils.ts. */
const slugify = (value = '') =>
  String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

module.exports = slugify;

/** Slug único: añade -2, -3… si ya está tomado (`isTaken(slug)` devuelve promesa). */
const uniqueSlug = async (base, isTaken) => {
  const root = slugify(base).slice(0, 200) || 'item';
  let candidate = root;
  for (let n = 2; await isTaken(candidate); n += 1) candidate = `${root}-${n}`;
  return candidate;
};

module.exports.uniqueSlug = uniqueSlug;
