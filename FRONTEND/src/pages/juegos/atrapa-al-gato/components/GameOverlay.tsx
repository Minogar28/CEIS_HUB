import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { Input } from '@/components/ui/Input';
import { ROUTES } from '@/routes/routes';
import { MAX_NAME, type GameRecord, type RecordResult } from '../helpers/game';
import type { GamePhase } from '../hooks/useCatGame';

interface GameOverlayProps {
  phase: GamePhase;
  score: number;
  record: GameRecord | null;
  result: RecordResult;
  onStart: () => void;
  onResume: () => void;
  onSaveName: (name: string) => void;
}

const RESULT_TEXT: Record<RecordResult, string> = {
  nuevo: '¡Primer récord en este navegador!',
  superado: '¡Récord superado!',
  igual: '¡Igualaste el récord!',
  'no-superado': 'Esta vez no superaste el récord.',
};

const BackLink = () => (
  <Link to={ROUTES.games} className={buttonClasses({ variant: 'secondary' })}>
    Volver a Juegos
  </Link>
);

/** Nombre opcional de quien tiene el récord. */
const NameForm: React.FC<{ initial: string; onSave: (name: string) => void }> = ({ initial, onSave }) => {
  const [name, setName] = useState(initial);
  const [saved, setSaved] = useState(false);
  return (
    <form
      className="flex w-full items-end gap-2 text-left"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(name);
        setSaved(true);
      }}
    >
      <div className="min-w-0 flex-1">
        <Input
          label="Tu nombre (opcional)"
          value={name}
          maxLength={MAX_NAME}
          autoComplete="nickname"
          onChange={(e) => {
            setName(e.target.value);
            setSaved(false);
          }}
        />
      </div>
      <Button type="submit" variant="outline" disabled={saved}>
        {saved ? 'Guardado' : 'Guardar'}
      </Button>
    </form>
  );
};

/** Pantallas de inicio, pausa y fin, encima del área de juego. */
export const GameOverlay: React.FC<GameOverlayProps> = ({ phase, score, record, result, onStart, onResume, onSaveName }) => {
  if (phase === 'jugando') return null;
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center overflow-y-auto bg-overlay p-4">
      <section aria-labelledby="juego-pantalla" className="m-auto flex w-full max-w-sm flex-col items-center gap-3 rounded-2xl border border-border bg-surface p-5 text-center shadow-xl sm:p-6">
        {phase === 'inicio' && (
          <>
            <img src="/gato-caida.png" alt="" width={72} height={72} className="[image-rendering:pixelated] dark:[filter:drop-shadow(1px_0_0_#b6d6f3)_drop-shadow(-1px_0_0_#b6d6f3)_drop-shadow(0_-1px_0_#b6d6f3)]" />
            <h2 id="juego-pantalla" className="text-xl font-bold text-fg">
              ¡Llueven gatos en la Torre del Reloj!
            </h2>
            <p className="text-sm text-fg-muted">Mueve la canasta con el mouse, el dedo o las flechas del teclado. Si se te escapan tres, se acaba.</p>
            <p className="hidden text-sm font-medium text-fg motion-reduce:block">Tienes activada la reducción de movimiento: los gatos caen más despacio.</p>
            <Button size="lg" leftIcon={<Play className="h-5 w-5" aria-hidden />} onClick={onStart}>
              Jugar
            </Button>
          </>
        )}
        {phase === 'pausa' && (
          <>
            <h2 id="juego-pantalla" className="text-xl font-bold text-fg">
              Juego en pausa
            </h2>
            <p className="text-sm text-fg-muted tabular-nums">Llevas {score} puntos.</p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button autoFocus leftIcon={<Play className="h-4 w-4" aria-hidden />} onClick={onResume}>
                Continuar
              </Button>
              <BackLink />
            </div>
          </>
        )}
        {phase === 'fin' && (
          <>
            <h2 id="juego-pantalla" className="text-lg font-bold text-fg">
              Fin del juego
            </h2>
            <p className="text-4xl font-black tabular-nums text-fg">
              {score} <span className="text-base font-semibold text-fg-muted">puntos</span>
            </p>
            <p className="text-sm text-fg-muted" role="status">
              {RESULT_TEXT[result]}
              {record && result === 'no-superado' && ` Está en ${record.score}${record.name ? `, de ${record.name}` : ''}.`}
            </p>
            {record && (result === 'nuevo' || result === 'superado') && <NameForm initial={record.name} onSave={onSaveName} />}
            <div className="flex flex-wrap justify-center gap-2">
              <Button autoFocus leftIcon={<RotateCcw className="h-4 w-4" aria-hidden />} onClick={onStart}>
                Jugar de nuevo
              </Button>
              <BackLink />
            </div>
          </>
        )}
      </section>
    </div>
  );
};
