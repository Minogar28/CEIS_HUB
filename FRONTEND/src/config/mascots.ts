/** Animaciones incluidas. Las claves son las de BACKEND/src/Shared/mascots.js (lo comprueba un test). */
/**
 * `gif`, `wide` y `still` (quieta) son de la barra, donde la animación sale de detrás del logo.
 * `foot` y `footStill` son del pie en celulares: 216×76 px con la escena en el centro.
 */
export const BUILTIN_MASCOTS = {
  gato: { name: 'Gato del CEIS', gif: '/gato-topbar.gif', wide: '/gato-topbar-ancho.gif', still: '/gato-topbar.png', height: 69, foot: '/gato-pie.gif', footStill: '/gato-pie.png' },
  navidad: { name: 'Gato navideño', gif: '/gato-navidad.gif', wide: '/gato-navidad-ancho.gif', still: '/gato-navidad.png', height: 76, foot: '/gato-navidad-pie.gif', footStill: '/gato-navidad-pie.png' },
} as const;

export type BuiltinMascot = keyof typeof BUILTIN_MASCOTS;

export const isBuiltinMascot = (value: string): value is BuiltinMascot => Object.hasOwn(BUILTIN_MASCOTS, value);

export const NO_MASCOT = 'ninguna';
export const MAX_MASCOT_GIFS = 12;
