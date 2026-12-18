import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { CircuitBackdrop } from '@/components/effects/CircuitBackdrop';
import { HyperText } from '@/components/dusk/HyperText';
import { BrandMark } from '@/components/ui/BrandMark';
import { useAuth } from '@/hooks/useAuth';
import type { FarewellState } from '@/hooks/useLogout';
import { ROUTES } from '@/routes/routes';

const action =
  'inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

/** Despedida tras cerrar sesión: el mensaje se descifra letra a letra, como en el 404. */
const Farewell: React.FC = () => {
  const state = useLocation().state as FarewellState | null;
  const { user, logout } = useAuth();
  const name = state?.name;

  // Se cierra aquí (ver useLogout). Solo si se llegó desde "Cerrar sesión", no por escribir la dirección.
  useEffect(() => {
    if (state?.signingOut && user) logout();
  }, [state, user, logout]);

  return (
    <main className="relative isolate flex min-h-screen w-full items-center justify-center overflow-hidden bg-gradient-to-br from-udec-blue via-ceis-dark to-night p-6 text-center text-white">
      <CircuitBackdrop variant="full" color="var(--color-circuit)" animated />

      <div className="max-w-xl space-y-6 animate-fade-in">
        <div className="flex justify-center">
          <BrandMark tone="inverse" />
        </div>
        <HyperText as="h1" trigger="mount" replayOnHover duration={900} className="font-mono text-4xl font-bold text-white sm:text-5xl">
          {`¡Hasta pronto${name ? `, ${name}` : ''}!`}
        </HyperText>
        <HyperText
          as="p"
          trigger="mount"
          replayOnHover
          delay={350}
          duration={1400}
          seed={7}
          className="font-mono text-base font-semibold text-sky-100 sm:text-lg"
        >
          cerraste tu sesión de forma segura
        </HyperText>
        <p className="text-base leading-relaxed text-sky-100/90 sm:text-lg text-pretty">
          Gracias por pasar por CEIS HUB: aquí seguirán las noticias, los eventos y los semilleros cuando quieras volver.
        </p>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to={ROUTES.login} className={`${action} bg-white text-ceis-dark hover:bg-sky-50`}>
            <LogIn className="h-4 w-4" aria-hidden /> Volver a entrar
          </Link>
        </div>
      </div>
    </main>
  );
};

export default Farewell;
