import React from 'react';
import { LOGO_URL } from '@/config/brand';
import { cn } from '@/helpers/utils';

export interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  /** Segunda línea bajo "CEIS HUB". */
  subtitle?: string;
  className?: string;
  /** inverse: sobre fondos oscuros fijos (pie de página). */
  tone?: 'default' | 'inverse';
  /** Solo el escudo, sin texto visible. */
  iconOnly?: boolean;
}

const ICON = { sm: 'w-9 h-9', md: 'w-10 h-10', lg: 'w-16 h-16' };
const TITLE = { sm: 'text-sm', md: 'text-lg', lg: 'text-xl' };

/** Marca única de CEIS HUB: el escudo del consejo y la misma tipografía en todo el sitio. */
export const BrandMark: React.FC<BrandMarkProps> = ({ size = 'md', subtitle, className, tone = 'default', iconOnly = false }) => (
  <span className={cn('inline-flex items-center gap-2.5', className)}>
    <img src={LOGO_URL} alt={iconOnly ? 'CEIS HUB' : ''} width={192} height={192} className={cn('shrink-0 object-contain', ICON[size])} />
    {!iconOnly && (
      <span className="leading-tight text-left">
        <span className={cn('block font-bold tracking-tight whitespace-nowrap', tone === 'inverse' ? 'text-white' : 'text-ceis-dark dark:text-white', TITLE[size])}>
          CEIS HUB
        </span>
        {subtitle && <span className="block text-xs text-fg-muted">{subtitle}</span>}
      </span>
    )}
  </span>
);

export default BrandMark;
