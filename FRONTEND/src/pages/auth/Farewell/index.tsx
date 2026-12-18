import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogIn, Newspaper } from 'lucide-react';
import { CircuitBackdrop } from '@/components/effects/CircuitBackdrop';
import { BrandMark } from '@/components/ui/BrandMark';
import { useAuth } from '@/hooks/useAuth';
import type { FarewellState } from '@/hooks/useLogout';
import { ROUTES } from '@/routes/routes';

const action =
  'inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

/** Despedida tras cerrar sesión, sobre el fondo de circuitos (quieto) y con una invitación a volver. */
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
      <CircuitBackdrop variant="full" color="var(--color-circuit)" />

      <div className="max-w-xl space-y-6 animate-fade-in">
        <div className="flex justify-center">
          <BrandMark tone="inverse" />
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
          ¡Hasta pronto{name ? `, ${name}` : ''}!
        </h1>
        <p className="text-base leading-relaxed text-sky-100/90 sm:text-lg text-pretty">
          Cerraste tu sesión de forma segura. Gracias por pasar por CEIS HUB: aquí seguirán las noticias, los eventos y los
          semilleros cuando quieras volver.
        </p>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to={ROUTES.login} className={`${action} bg-white text-ceis-dark hover:bg-sky-50`}>
            <LogIn className="h-4 w-4" aria-hidden /> Volver a entrar
          </Link>
          <Link to={ROUTES.news} className={`${action} border border-white/40 text-white hover:bg-white/10`}>
            <Newspaper className="h-4 w-4" aria-hidden /> Ver las noticias
          </Link>
        </div>
      </div>
    </main>
  );
};

export default Farewell;
