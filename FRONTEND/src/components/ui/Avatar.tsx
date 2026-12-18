import React, { useState } from 'react';
import { cn } from '@/helpers/utils';
import { initials, mediaUrl } from '@/helpers/media';

export interface AvatarProps {
  name?: string | null;
  src?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  /** circle = foto de perfil; rounded = logo de semillero (completo); photo = retrato en cuadro (recortado). */
  shape?: 'circle' | 'rounded' | 'photo';
  className?: string;
}

const SIZES = {
  xs: 'w-7 h-7 text-[10px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-16 h-16 text-lg',
  xl: 'w-24 h-24 text-2xl',
  '2xl': 'w-32 h-32 text-3xl',
};

/**
 * Foto de perfil o logo con respaldo de iniciales. Si la imagen no carga
 * (URL rota, archivo borrado) cae a las iniciales en lugar de un ícono roto.
 */
export const Avatar: React.FC<AvatarProps> = ({ name, src, size = 'md', shape = 'circle', className }) => {
  const url = mediaUrl(src);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(url) && failedUrl !== url;

  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden select-none',
        'bg-ceis-primary/10 text-ceis-primary dark:bg-ceis-secondary/15 dark:text-ceis-secondary font-semibold',
        'ring-1 ring-inset ring-black/5 dark:ring-white/10',
        shape === 'circle' ? 'rounded-full' : 'rounded-2xl',
        SIZES[size],
        className
      )}
    >
      {showImage ? (
        <img
          src={url}
          alt={name ? `Foto de ${name}` : ''}
          loading="lazy"
          decoding="async"
          className={cn('w-full h-full', shape === 'rounded' ? 'object-contain p-[8%] bg-white dark:bg-white/90' : 'object-cover')}
          onError={() => setFailedUrl(url ?? null)}
        />
      ) : (
        <span aria-hidden="true">{initials(name)}</span>
      )}
    </span>
  );
};

export default Avatar;
