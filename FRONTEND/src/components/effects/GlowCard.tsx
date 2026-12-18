import React from 'react';
import SpotlightCard from '@/components/reactbits/SpotlightCard/SpotlightCard';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/helpers/utils';

/**
 * SpotlightCard de React Bits con la piel del sitio: superficie y borde de los tokens,
 * radio de 16 px y un foco azul que sigue al cursor (y al foco del teclado).
 */
export const GlowCard: React.FC<{ className?: string; children: React.ReactNode; padding?: number }> = ({
  className,
  children,
  padding = 0,
}) => {
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === 'dark';
  return (
    <SpotlightCard
      theme={resolvedTheme}
      spotlightColor={dark ? '#60a5fa' : '#4677ea'}
      intensity={dark ? 0.22 : 0.35}
      spotlightSize={280}
      borderGlow={0.9}
      proximity={60}
      className={cn('h-full', className)}
      style={
        {
          padding,
          borderRadius: 16,
          '--spotlight-card-surface': 'var(--surface)',
          '--spotlight-card-border': 'var(--border)',
          '--spotlight-card-shadow': dark ? 'none' : '0 1px 2px rgb(15 23 42 / 0.04), 0 12px 32px -20px rgb(15 23 42 / 0.18)',
        } as React.CSSProperties
      }
    >
      {children}
    </SpotlightCard>
  );
};

export default GlowCard;
