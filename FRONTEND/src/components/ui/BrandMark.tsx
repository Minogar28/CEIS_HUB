import React from 'react';
import { GraduationCap } from 'lucide-react';
import { cn } from '@/helpers/utils';

export interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  /** Segunda línea bajo "CEIS HUB". */
  subtitle?: string;
  className?: string;
  /** inverse: sobre fondos oscuros fijos (pie de página). */
  tone?: 'default' | 'inverse';
}

const TILE = { sm: 'w-9 h-9 rounded-xl', md: 'w-10 h-10 rounded-xl', lg: 'w-12 h-12 rounded-2xl' };
const ICON = { sm: 'w-5 h-5', md: 'w-5.5 h-5.5', lg: 'w-6.5 h-6.5' };
const TITLE = { sm: 'text-sm', md: 'text-lg', lg: 'text-xl' };

/** Marca única de CEIS HUB: mismo tile, mismo ícono y misma tipografía en todo el sitio. */
export const BrandMark: React.FC<BrandMarkProps> = ({ size = 'md', subtitle, className, tone = 'default' }) => (
  <span className={cn('inline-flex items-center gap-2.5', className)}>
    <span
      className={cn(
        'flex shrink-0 items-center justify-center bg-gradient-to-br from-ceis-primary to-ceis-accent text-white',
        'shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_6px_16px_-6px_rgb(28_135_147/0.6)]',
        TILE[size]
      )}
    >
      <GraduationCap className={ICON[size]} strokeWidth={2} />
    </span>
    <span className="leading-tight text-left">
      <span className={cn('block font-bold tracking-tight', tone === 'inverse' ? 'text-white' : 'text-ceis-dark dark:text-white', TITLE[size])}>CEIS HUB</span>
      {subtitle && <span className="block text-xs text-fg-muted">{subtitle}</span>}
    </span>
  </span>
);

export default BrandMark;
