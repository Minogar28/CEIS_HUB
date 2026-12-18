import React from 'react';
import { cn } from '@/helpers/utils';
import { useSiteFooter } from '@/hooks/useSiteFooter';

/**
 * "Únete" al canal o comunidad oficial de WhatsApp. El enlace se pone en Configuración → Pie de
 * página; sin enlace no se muestra nada.
 */
/** Logo de WhatsApp en línea (Lucide no trae marcas): globo de chat con el teléfono. */
const WhatsAppGlyph: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" aria-hidden>
    <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.3789 2.27907 14.6926 2.78382 15.8877C3.06278 16.5481 3.20226 16.8784 3.21953 17.128C3.2368 17.3776 3.16334 17.6521 3.01642 18.2012L2 22L5.79877 20.9836C6.34788 20.8367 6.62244 20.7632 6.87202 20.7805C7.12161 20.7977 7.45185 20.9372 8.11235 21.2162C9.30745 21.7209 10.6211 22 12 22Z" />
    <path d="M8.58815 12.3773L9.45909 11.2956C9.82616 10.8397 10.2799 10.4153 10.3155 9.80826C10.3244 9.65494 10.2166 8.96657 10.0008 7.58986C9.91601 7.04881 9.41086 7 8.97332 7C8.40314 7 8.11805 7 7.83495 7.12931C7.47714 7.29275 7.10979 7.75231 7.02917 8.13733C6.96539 8.44196 7.01279 8.65187 7.10759 9.07169C7.51023 10.8548 8.45481 12.6158 9.91948 14.0805C11.3842 15.5452 13.1452 16.4898 14.9283 16.8924C15.3481 16.9872 15.558 17.0346 15.8627 16.9708C16.2477 16.8902 16.7072 16.5229 16.8707 16.165C17 15.8819 17 15.5969 17 15.0267C17 14.5891 16.9512 14.084 16.4101 13.9992C15.0334 13.7834 14.3451 13.6756 14.1917 13.6845C13.5847 13.7201 13.1603 14.1738 12.7044 14.5409L11.6227 15.4118" />
  </svg>
);

export const WhatsAppButton: React.FC<{ variant?: 'floating' | 'inline'; className?: string }> = ({ variant = 'floating', className }) => {
  const url = useSiteFooter()?.whatsappUrl;
  if (!url) return null;

  const label = 'Únete al canal de WhatsApp del CEIS';
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} (se abre en otra pestaña)`}
      title={label}
      className={cn(
        // Verde de WhatsApp con texto oscuro: contraste ~10:1
        'group inline-flex cursor-pointer items-center gap-2 rounded-full bg-whatsapp font-semibold text-whatsapp-ink transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-whatsapp',
        variant === 'floating'
          ? 'fixed bottom-6 left-6 z-40 h-12 px-3.5 text-sm shadow-[0_12px_32px_-12px_rgb(37_211_102/0.8)] hover:shadow-[0_16px_40px_-12px_rgb(37_211_102/0.9)] sm:px-4'
          : 'h-10 px-4 text-sm',
        className
      )}
    >
      <WhatsAppGlyph size={variant === 'floating' ? 22 : 18} />
      <span className={variant === 'floating' ? 'hidden sm:inline' : undefined}>Únete al canal</span>
    </a>
  );
};
