import type { FC, ReactNode } from 'react';

export interface ChromaItem {
  key: string;
  /** Portada; sin ella se pinta `placeholder` sobre el acento. */
  image?: string;
  placeholder?: ReactNode;
  fit?: 'cover' | 'contain';
  /** Color del foco de luz y del borde de esta tarjeta. */
  accent?: string;
  /** Va encima de la portada (fecha, modalidad…). */
  overlay?: ReactNode;
  content: ReactNode;
}

export interface ChromaGridProps {
  items: ChromaItem[];
  columns?: number;
  minCardWidth?: number;
  gap?: number;
  radius?: number;
  softness?: number;
  damping?: number;
  fadeOut?: number;
  grayscale?: number;
  dim?: number;
  glow?: number;
  borderGlow?: number;
  reveal?: 'spotlight' | 'card';
  aspectRatio?: string;
  cardRadius?: number;
  frame?: boolean;
  theme?: 'dark' | 'light';
  className?: string;
}

export const ChromaGrid: FC<ChromaGridProps>;
export default ChromaGrid;
