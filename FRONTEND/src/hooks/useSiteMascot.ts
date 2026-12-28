import { getMascot } from '@/services/site.service';
import type { SiteMascot } from '@/types/site.types';
import { createSharedResource } from './createSharedResource';

/** Animación elegida en Configuración: un pedido por pestaña. `null` mientras llega; si falla, la del gato. */
const mascot = createSharedResource(() => getMascot().catch((): SiteMascot => ({ selected: 'gato', gifs: [] })));

export const setSiteMascot = mascot.set;
export const useSiteMascot = mascot.use;
