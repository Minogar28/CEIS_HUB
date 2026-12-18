import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { visitModuleOf, visitSession } from '@/helpers/visits';
import { recordView } from '@/services/analytics.service';

/** Cuenta la visita al módulo actual. Respeta "No rastrear" y nunca molesta si falla. */
export function useVisitTracking(): void {
  const { pathname } = useLocation();
  const { isAuthenticated, isLoading } = useAuth();
  const module = visitModuleOf(pathname);
  // Inicio y panel redirigen al login sin sesión: eso no es una visita
  const isReachable = isAuthenticated || (module !== 'home' && module !== 'panel');

  useEffect(() => {
    if (!module || isLoading || !isReachable || navigator.doNotTrack === '1') return;
    recordView(module, visitSession()).catch(() => {});
  }, [module, isLoading, isReachable]);
}
