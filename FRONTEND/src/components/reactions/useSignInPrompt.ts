import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ROUTES } from '@/routes/routes';

/** Aviso para quien reacciona sin sesión, con un atajo que lo devuelve a esta misma página. */
export function useSignInPrompt() {
  const navigate = useNavigate();
  const location = useLocation();
  return useCallback(
    (message: string) =>
      toast(message, {
        action: {
          label: 'Iniciar sesión',
          onClick: () =>
            navigate(ROUTES.login, {
              state: { from: `${location.pathname}${location.search}` },
            }),
        },
      }),
    [navigate, location.pathname, location.search]
  );
}
