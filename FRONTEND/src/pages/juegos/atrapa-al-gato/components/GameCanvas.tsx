import React from 'react';
import { cn } from '@/helpers/utils';
import { POOL_SIZE } from '../helpers/game';
import type { Popup } from '../hooks/useCatGame';
import { Basket } from './Basket';
import { Cat } from './Cat';

interface GameCanvasProps {
  areaRef: React.RefObject<HTMLDivElement | null>;
  basketBackRef: React.RefObject<HTMLDivElement | null>;
  basketFrontRef: React.RefObject<HTMLDivElement | null>;
  catRefs: React.RefObject<(HTMLDivElement | null)[]>;
  playing: boolean;
  popups: Popup[];
  onPopupEnd: (id: number) => void;
  /** Pantallas de inicio, pausa y fin. */
  children: React.ReactNode;
}

const CAT_SLOTS = Array.from({ length: POOL_SIZE }, (_, i) => i);

/** Área de juego: ocupa cerca del 60 % del alto de la pantalla. */
export const GameCanvas: React.FC<GameCanvasProps> = ({ areaRef, basketBackRef, basketFrontRef, catRefs, playing, popups, onPopupEnd, children }) => (
  <div className="relative overflow-hidden rounded-2xl border border-border">
    <div
      ref={areaRef}
      role="application"
      tabIndex={playing ? 0 : -1}
      aria-label="Área de juego. Mueve la canasta con las flechas izquierda y derecha; pausa con Escape."
      className={cn(
        'juego-area relative h-[60vh] min-h-[380px] w-full select-none overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ceis-primary',
        // Mientras se juega, el dedo mueve la canasta y no la página
        playing && 'cursor-none touch-none'
      )}
    >
      <Basket ref={basketBackRef} layer="atras" />
      {CAT_SLOTS.map((i) => (
        <Cat
          key={i}
          ref={(el) => {
            catRefs.current[i] = el;
          }}
        />
      ))}
      <Basket ref={basketFrontRef} layer="frente" />
      {popups.map((popup) => (
        <span
          key={popup.id}
          aria-hidden
          onAnimationEnd={() => onPopupEnd(popup.id)}
          style={{ left: `clamp(4rem, ${popup.left}%, calc(100% - 4rem))` }}
          className={cn('juego-aviso pointer-events-none absolute bottom-24 z-40 whitespace-nowrap font-mono text-xl font-black', popup.tone === 'bien' ? 'text-[#ffe08a]' : 'text-[#ff8a94]')}
        >
          {popup.text}
        </span>
      ))}
    </div>
    {children}
  </div>
);
