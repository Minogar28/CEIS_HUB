/** Animaciones incluidas en el sitio (FRONTEND/src/config/mascots.ts tiene sus archivos). */
const BUILTIN_MASCOTS = ['gato', 'navidad'];
/** Valor de `selected` para no mostrar ninguna. */
const NO_MASCOT = 'ninguna';
const MAX_MASCOT_GIFS = 12;
const DEFAULT_MASCOT = { selected: 'gato', gifs: [] };

module.exports = { BUILTIN_MASCOTS, NO_MASCOT, MAX_MASCOT_GIFS, DEFAULT_MASCOT };
