import { useEffect, useState } from 'react';
import { usePermissions } from '@/hooks/usePermissions';
import { STAT_CARDS } from '../helpers/dashboard';

/** Tarjetas visibles según permisos + carga paralela de los contadores. */
export function useDashboard() {
  const { hasPermission, hasAnyPermission } = usePermissions();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  const visibleCards = STAT_CARDS.filter(
    (card) =>
      (!card.permission || hasPermission(card.permission)) &&
      (!card.anyPermission || hasAnyPermission(card.anyPermission))
  );

  useEffect(() => {
    let cancelled = false;

    // Cada tarjeta falla de forma independiente: un módulo caído no vacía el resto
    Promise.all(
      visibleCards.map((card) =>
        card
          .load()
          .then((value) => [card.key, value] as const)
          .catch(() => [card.key, NaN] as const)
      )
    )
      .then((entries) => {
        if (cancelled) return;
        setCounts(Object.fromEntries(entries.filter(([, v]) => !Number.isNaN(v))));
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // Los permisos no cambian sin recargar la sesión
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { visibleCards, counts, isLoading };
}
