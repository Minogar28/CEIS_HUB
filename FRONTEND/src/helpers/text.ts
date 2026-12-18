/** Minúsculas, sin tildes ni espacios en los extremos: la base de toda búsqueda. */
export const normalizeText = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

/** ¿Algún campo contiene la búsqueda? Una búsqueda vacía coincide con todo. */
export function includesText(query: string, ...fields: (string | null | undefined)[]): boolean {
  const needle = normalizeText(query);
  return !needle || fields.some((field) => field && normalizeText(field).includes(needle));
}
