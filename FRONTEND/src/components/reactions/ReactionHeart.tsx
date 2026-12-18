import React, { useState } from 'react';
import PulseHeart from '@/components/reactbits/PulseHeart/PulseHeart';
import { useReaction } from '@/hooks/useReactions';
import { cn } from '@/helpers/utils';
import type { ReactionType } from '@/types/reactions.types';
import { useSignInPrompt } from './useSignInPrompt';

interface ReactionHeartProps {
  type: ReactionType;
  id: string;
  /** Nombre del contenido para el lector de pantalla. */
  title: string;
  size?: number;
  className?: string;
}

/** Corazón azul con contador. Va por encima del enlace que cubre la tarjeta (`relative z-10`). */
export const ReactionHeart: React.FC<ReactionHeartProps> = ({ type, id, title, size = 16, className }) => {
  const { summary, like, signedIn } = useReaction(type, id);
  const promptSignIn = useSignInPrompt();
  // Sin sesión el botón ya animó su propio contador: se vuelve a montar para descartarlo
  const [attempt, setAttempt] = useState(0);

  const onChange = (liked: boolean) => {
    if (!signedIn) {
      setAttempt((n) => n + 1);
      promptSignIn('Inicia sesión para reaccionar.');
      return;
    }
    void like(liked);
  };

  return (
    <PulseHeart
      key={attempt}
      liked={summary.liked}
      count={summary.likes}
      onChange={onChange}
      label={`Me gusta «${title}»`}
      size={size}
      corner={999}
      likedColor="var(--color-ceis-accent)"
      idleColor="var(--fg-muted)"
      pillColor="var(--surface)"
      textColor="var(--fg)"
      beat={4}
      className={cn('relative z-10 shrink-0', className)}
    />
  );
};

export default ReactionHeart;
