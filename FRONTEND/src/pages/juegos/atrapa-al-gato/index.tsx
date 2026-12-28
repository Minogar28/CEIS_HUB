import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Pause } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PublicPageHeader } from '@/components/ui/PublicPageHeader';
import { cn } from '@/helpers/utils';
import { ROUTES } from '@/routes/routes';
import { GameCanvas } from './components/GameCanvas';
import { GameOverlay } from './components/GameOverlay';
import { CATS, MAX_LIVES } from './helpers/game';
import { useCatGame } from './hooks/useCatGame';
import './juego.css';

const Stat: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <dt className="text-xs font-medium text-fg-muted">{label}</dt>
    <dd className="flex h-7 items-center text-xl font-bold tabular-nums text-fg">{children}</dd>
  </div>
);

export const CatGame: React.FC = () => {
  const { phase, score, lives, record, result, popups, areaRef, basketBackRef, basketFrontRef, catRefs, start, pause, resume, saveName, removePopup } = useCatGame();

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <PublicPageHeader
        title="Atrapa al gato"
        actions={
          <Link to={ROUTES.games} className="inline-flex items-center gap-1.5 text-sm font-medium text-ceis-primary hover:underline dark:text-ceis-secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Todos los juegos
          </Link>
        }
      />

      <div className="flex items-center justify-between gap-4">
        <dl className="flex gap-6 sm:gap-10">
          <Stat label="Puntos">
            <span data-testid="puntos">{score}</span>
          </Stat>
          <Stat label="Vidas">
            <span role="img" aria-label={`${lives} de ${MAX_LIVES}`} className="flex gap-1">
              {Array.from({ length: MAX_LIVES }, (_, i) => (
                <img key={i} src="/juego-vida.png" alt="" width={24} height={21} className={cn('[image-rendering:pixelated]', i >= lives && 'opacity-25 grayscale')} />
              ))}
            </span>
          </Stat>
          <Stat label="Récord">
            <span className="max-w-32 truncate sm:max-w-60">
              {record?.score ?? 0}
              {record?.name && <span className="ml-1.5 text-sm font-medium text-fg-muted">{record.name}</span>}
            </span>
          </Stat>
        </dl>
        <Button variant="outline" onClick={pause} disabled={phase !== 'jugando'} leftIcon={<Pause className="h-4 w-4" aria-hidden />}>
          Pausa
        </Button>
      </div>

      <GameCanvas
        areaRef={areaRef}
        basketBackRef={basketBackRef}
        basketFrontRef={basketFrontRef}
        catRefs={catRefs}
        playing={phase === 'jugando'}
        popups={popups}
        onPopupEnd={removePopup}
      >
        <GameOverlay phase={phase} score={score} record={record} result={result} onStart={start} onResume={resume} onSaveName={saveName} />
      </GameCanvas>
      <p className="sr-only" role="status">
        {phase === 'jugando' && lives < MAX_LIVES ? `Te quedan ${lives} vidas` : ''}
      </p>

      <ul className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Los gatos">
        {Object.entries(CATS).map(([kind, cat]) => (
          <li key={kind} className="flex items-center gap-3">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#84c8ee]">
              <img src={cat.sprites[0]} alt="" width={48} height={48} className="[image-rendering:pixelated]" />
            </span>
            <span className="min-w-0 text-sm">
              <span className="block font-semibold text-fg">{cat.name}</span>
              <span className="block text-fg-muted">{cat.effect}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CatGame;
