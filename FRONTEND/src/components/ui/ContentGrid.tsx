import React from 'react';
import ChromaGrid, { type ChromaItem } from '@/components/reactbits/ChromaGrid/ChromaGrid';
import { useTheme } from '@/hooks/useTheme';

/** Grilla de contenido público: las portadas toman color bajo el cursor (siempre a color en pantallas táctiles). */
export const ContentGrid: React.FC<{ items: ChromaItem[]; aspectRatio?: string }> = ({ items, aspectRatio = '16 / 9' }) => {
  const { resolvedTheme } = useTheme();
  // Sin ninguna foto, el relleno se queda en una franja
  const ratio = items.some((item) => item.image) ? aspectRatio : '16 / 5';
  return <ChromaGrid items={items} theme={resolvedTheme} columns={3} minCardWidth={270} gap={20} radius={320} cardRadius={16} glow={0.35} aspectRatio={ratio} />;
};

export default ContentGrid;
