import { useSyncExternalStore } from 'react';
import { DEFAULT_FOOTER } from '@/data/siteDefaults';
import { getFooter } from '@/services/site.service';
import type { SiteFooter } from '@/types/site.types';

/*
 * Un único pedido por pestaña: el pie de página se pinta en todas las páginas
 * públicas y no cambia al navegar. Al guardarlo en Configuración se publica
 * aquí con setSiteFooter y el pie se actualiza sin recargar.
 */
let current: SiteFooter = DEFAULT_FOOTER;
let requested = false;
const listeners = new Set<() => void>();

export function setSiteFooter(next: SiteFooter): void {
  current = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!requested) {
    requested = true;
    getFooter()
      .then(setSiteFooter)
      .catch(() => {
        /* Se queda el contenido de fábrica */
      });
  }
  return () => listeners.delete(listener);
}

export function useSiteFooter(): SiteFooter {
  return useSyncExternalStore(subscribe, () => current);
}
