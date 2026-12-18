import { getFooter } from '@/services/site.service';
import { createSharedResource } from './createSharedResource';

/*
 * Pie de página tal como está en la BD: un pedido por pestaña. Vale `null` mientras llega.
 * Al guardarlo en Configuración se publica con setSiteFooter y el pie cambia sin recargar.
 */
const footer = createSharedResource(getFooter);

export const setSiteFooter = footer.set;
export const useSiteFooter = footer.use;

/** `{year}` en el texto de derechos se cambia por el año en curso. */
export const renderCopyright = (text: string) => text.replaceAll('{year}', String(new Date().getFullYear()));
