import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { toast } from 'sonner';
import { getReactions, setLike, setRating } from '@/services/reactions.service';
import { ApiError } from '@/helpers/apiError';
import { useAuth } from '@/states/AuthContext';
import type { ReactionSummary, ReactionType } from '@/types/reactions.types';

/**
 * Corazones y calificaciones compartidos por toda la página: la tarjeta y el detalle
 * de un mismo contenido muestran siempre el mismo estado.
 */
const store = new Map<string, ReactionSummary>();
const listeners = new Set<() => void>();
const keyOf = (type: ReactionType, id: string) => `${type}:${id}`;
const put = (type: ReactionType, summary: ReactionSummary) => {
  store.set(keyOf(type, summary.id), summary);
  listeners.forEach((notify) => notify());
};
const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

/** Carga los totales de una lista; vuelve a pedirlos cuando cambia la sesión. */
export function useReactionsFor(type: ReactionType, ids: string[]) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const joined = ids.join(',');
  useEffect(() => {
    if (!joined) return;
    let cancelled = false;
    getReactions(type, joined.split(','))
      .then((rows) => {
        if (!cancelled) rows.forEach((row) => put(type, row));
      })
      .catch(() => {
        /* Las reacciones son un extra: si fallan, la página sigue igual */
      });
    return () => {
      cancelled = true;
    };
  }, [type, joined, userId]);
}

const EMPTY: ReactionSummary = {
  id: '',
  likes: 0,
  liked: false,
  rating: { average: null, count: 0, mine: null },
};

/** Estado de un contenido y las acciones para cambiarlo. */
export function useReaction(type: ReactionType, id: string) {
  const { user } = useAuth();
  const summary = useSyncExternalStore(subscribe, () => store.get(keyOf(type, id))) ?? { ...EMPTY, id };

  const save = useCallback(
    async (optimistic: ReactionSummary, call: () => Promise<ReactionSummary>) => {
      const previous = store.get(keyOf(type, id)) ?? { ...EMPTY, id };
      put(type, optimistic);
      try {
        put(type, await call());
        return true;
      } catch (error) {
        put(type, previous);
        toast.error(error instanceof ApiError ? error.message : 'No se pudo guardar tu reacción.');
        return false;
      }
    },
    [type, id]
  );

  const like = useCallback(
    (liked: boolean) => {
      const current = store.get(keyOf(type, id)) ?? { ...EMPTY, id };
      const likes = Math.max(0, current.likes + (liked === current.liked ? 0 : liked ? 1 : -1));
      return save({ ...current, liked, likes }, () => setLike(type, id, liked));
    },
    [type, id, save]
  );

  const rate = useCallback(
    (value: number) => {
      const current = store.get(keyOf(type, id)) ?? { ...EMPTY, id };
      return save({ ...current, rating: { ...current.rating, mine: value || null } }, () => setRating(type, id, value));
    },
    [type, id, save]
  );

  return { summary, like, rate, signedIn: Boolean(user) };
}
