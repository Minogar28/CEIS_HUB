import React from 'react';
import PeekRating from '@/components/reactbits/PeekRating/PeekRating';
import { useReaction } from '@/hooks/useReactions';
import { useTheme } from '@/hooks/useTheme';
import { useSignInPrompt } from './useSignInPrompt';

const LABELS = ['Malo', 'Regular', 'Bueno', 'Muy bueno', 'Excelente'];
const decimal = new Intl.NumberFormat('es-CO', {
  maximumFractionDigits: 1,
  minimumFractionDigits: 1,
});

/** Ámbar con 3:1 sobre la superficie de cada tema (contorno no textual). */
const useStarColors = () => {
  const { resolvedTheme } = useTheme();
  return resolvedTheme === 'dark'
    ? { activeColor: '#fbbf24', idleColor: '#475569' }
    : { activeColor: '#d97706', idleColor: '#cbd5e1' };
};

const Average: React.FC<{ average: number | null; count: number }> = ({ average, count }) => (
  <span className="text-xs text-fg-muted">
    {average === null ? (
      'Sin calificaciones'
    ) : (
      <>
        <span className="font-semibold text-fg">{decimal.format(average)}</span> ·{' '}
        {count === 1 ? '1 calificación' : `${count} calificaciones`}
      </>
    )}
  </span>
);

/** Promedio de un evento finalizado, solo lectura (tarjetas). */
export const EventRatingSummary: React.FC<{ id: string }> = ({ id }) => {
  const { summary } = useReaction('events', id);
  const colors = useStarColors();
  return (
    <div className="flex items-center gap-2">
      <PeekRating readOnly value={Math.round(summary.rating.average ?? 0)} size={14} {...colors} />
      <Average {...summary.rating} />
    </div>
  );
};

/** Calificación del usuario para un evento finalizado (detalle). */
export const EventRatingInput: React.FC<{ id: string; title: string }> = ({ id, title }) => {
  const { summary, rate, signedIn } = useReaction('events', id);
  const promptSignIn = useSignInPrompt();
  const colors = useStarColors();

  const onChange = (value: number) => {
    if (!signedIn) {
      promptSignIn('Inicia sesión para calificar el evento.');
      return;
    }
    void rate(value);
  };

  return (
    <section aria-labelledby={`calificar-${id}`} className="rounded-xl bg-surface-2 p-4">
      <h3 id={`calificar-${id}`} className="text-sm font-semibold text-fg">
        ¿Cómo te pareció?
      </h3>
      <p className="mt-0.5 text-sm text-fg-muted">
        {summary.rating.mine
          ? 'Toca tu calificación otra vez para quitarla.'
          : 'Califica el evento de 1 a 5 estrellas.'}
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <PeekRating
          value={summary.rating.mine ?? 0}
          onChange={onChange}
          labels={LABELS}
          size={28}
          tipColor="var(--fg)"
          tipTextColor="var(--surface)"
          ariaLabel={`Calificación de «${title}»`}
          {...colors}
        />
        <Average {...summary.rating} />
      </div>
    </section>
  );
};
