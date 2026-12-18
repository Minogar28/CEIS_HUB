import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import { CircuitBackdrop } from '@/components/effects/CircuitBackdrop';
import { HyperText } from '@/components/dusk/HyperText';
import { ROUTES } from '@/routes/routes';

const action =
  'inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

/** Página 404: el mensaje se descifra letra a letra sobre circuitos con pulsos de luz. */
export const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <main className="relative isolate flex min-h-screen w-full items-center justify-center overflow-hidden bg-gradient-to-br from-udec-blue via-ceis-dark to-night p-6 text-center">
      <CircuitBackdrop variant="full" color="var(--color-circuit)" animated />

      <div className="max-w-4xl space-y-8">
        <p className="text-sm font-semibold tracking-wide text-sky-200">Error 404</p>
        <HyperText as="h1" trigger="mount" replayOnHover duration={900} className="font-mono text-6xl font-bold text-white sm:text-8xl">
          ¡Ups!
        </HyperText>
        <HyperText
          as="p"
          trigger="mount"
          replayOnHover
          delay={350}
          duration={1400}
          seed={7}
          className="font-mono text-xl font-semibold text-sky-100 sm:text-3xl"
        >
          parece que esto no está disponible
        </HyperText>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-sky-100/90 sm:text-base">
          La página que buscas no existe, cambió de dirección o ya no se publica. Pasa el cursor por el mensaje o vuelve a un
          lugar conocido.
        </p>

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button type="button" onClick={() => navigate(-1)} className={`${action} cursor-pointer border border-white/40 text-white hover:bg-white/10`}>
            <ArrowLeft className="h-4 w-4" aria-hidden /> Volver atrás
          </button>
          <Link to={ROUTES.home} className={`${action} bg-white text-ceis-dark hover:bg-sky-50`}>
            <Home className="h-4 w-4" aria-hidden /> Ir al inicio
          </Link>
        </div>
      </div>
    </main>
  );
};

export default NotFound;
