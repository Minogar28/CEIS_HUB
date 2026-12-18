/**
 * Escudo del CEIS: insignia circular con su fondo azul, recortada al círculo (inicio, credenciales,
 * carné 3D y malla). El original sin recortar está en FRONTEND/brand/logo-original.png.
 */
export const LOGO_URL = '/logo.png';
export const LOGO_LARGE_URL = '/logo.png';
/** El mismo escudo sin fondo, para usarlo como máscara (patrón holográfico del perfil). */
export const LOGO_MARK_URL = '/logo-mark.png';

/** Acentos de la marca para los componentes que reciben el color por propiedad. */
export const BRAND = {
  primary: '#15717b',
  /** Verde azulado con contraste AA bajo texto blanco. */
  primaryStrong: '#115e67',
  secondary: '#32c5af',
  dark: '#0f4c81',
  accent: '#4677ea',
  amber: '#f59e0b',
} as const;
