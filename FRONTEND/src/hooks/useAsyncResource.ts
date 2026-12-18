import { useCallback, useEffect, useEffectEvent, useState } from 'react';
import { ApiError, toApiError } from '@/helpers/apiError';

interface ResourceState<T> {
  /** Clave de la petición que produjo estos datos. */
  key: string;
  data: T | null;
  error: ApiError | null;
}

export interface UseAsyncResourceResult<T> {
  data: T | null;
  isLoading: boolean;
  error: ApiError | null;
  /** Vuelve a ejecutar el cargador con las mismas dependencias. */
  reload: () => void;
}

/**
 * Carga un recurso asíncrono sin llamar a setState de forma síncrona dentro del
 * efecto: el estado de carga se deriva comparando la clave de la petición en
 * curso con la de los datos ya recibidos.
 *
 * `deps` debe ser serializable; es lo que identifica a la petición.
 */
export function useAsyncResource<T>(
  loader: () => Promise<T>,
  deps: readonly unknown[]
): UseAsyncResourceResult<T> {
  const [state, setState] = useState<ResourceState<T>>({ key: '', data: null, error: null });
  const [reloadToken, setReloadToken] = useState(0);

  const key = `${JSON.stringify(deps)}|${reloadToken}`;

  // El cargador se recrea en cada render: se lee el último al disparar, sin que su identidad cuente
  const load = useEffectEvent(() => loader());

  useEffect(() => {
    let cancelled = false;

    load()
      .then((data) => {
        if (!cancelled) setState({ key, data, error: null });
      })
      .catch((error) => {
        if (!cancelled) setState({ key, data: null, error: toApiError(error) });
      });

    return () => {
      cancelled = true;
    };
  }, [key]);

  return {
    data: state.data,
    error: state.error,
    isLoading: state.key !== key,
    reload: useCallback(() => setReloadToken((n) => n + 1), []),
  };
}
