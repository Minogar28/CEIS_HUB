import type { CSSProperties } from 'react';

/** Color de respaldo para un área sin color en el catálogo. */
export const DEFAULT_AREA_COLOR = '#64748b';

/** Insignia de un área con su color del catálogo: fondo tenue, borde y texto legibles en ambos temas. */
export const areaBadgeStyle = (color: string | null | undefined): CSSProperties => {
  const c = color || DEFAULT_AREA_COLOR;
  return {
    backgroundColor: `color-mix(in srgb, ${c} 12%, transparent)`,
    borderColor: `color-mix(in srgb, ${c} 35%, transparent)`,
    color: `color-mix(in srgb, ${c} 70%, var(--color-fg))`,
  };
};
