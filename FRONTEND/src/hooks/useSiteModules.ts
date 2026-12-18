import { getSiteModules } from '@/services/site.service';
import type { SiteModule, SiteSection } from '@/types/site.types';
import { createSharedResource } from './createSharedResource';

/*
 * Contenido de las páginas públicas, tal como está en la BD: un pedido por pestaña. Mientras
 * llega vale `null` y las páginas muestran su esqueleto en vez de un texto inventado.
 */
const modules = createSharedResource(getSiteModules);

/** Tras guardar en Configuración: el sitio se actualiza sin recargar. */
export const setSiteModule = (module: SiteModule, sections: SiteSection[]): void => {
  const current = modules.get();
  if (current) modules.set({ ...current, [module]: sections });
};

/** Secciones de una página, en orden, incluidas las ocultas. `null` mientras cargan. */
export function useSiteSections(module: SiteModule): SiteSection[] | null {
  return modules.useSelect((value) => (value ? value[module] : null));
}

/** Una sección concreta; `undefined` mientras carga o si no está en la BD. */
export function useSiteSection(module: SiteModule, key: string): SiteSection | undefined {
  return useSiteSections(module)?.find((s) => s.key === key);
}
