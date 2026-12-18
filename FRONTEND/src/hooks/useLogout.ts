import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/routes';

/** Estado con el que se llega a la despedida. */
export interface FarewellState {
  name: string;
  signingOut: true;
}

/**
 * Lleva a la despedida, y es esa pantalla la que cierra la sesión al montarse. Así las rutas
 * protegidas no alcanzan a mandar al login: React Router navega dentro de una transición y,
 * si la sesión se borrara aquí mismo, la página actual se repintaría primero sin usuario.
 */
export function useLogout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  return useCallback(() => {
    const state: FarewellState = { name: user?.name.split(' ')[0] ?? '', signingOut: true };
    navigate(ROUTES.farewell, { replace: true, state });
  }, [navigate, user]);
}
