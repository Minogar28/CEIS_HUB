import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { detailErrorKind, findByIdOrSlug, type Addressable } from '@/helpers/contentDetail';
import { useAsyncResource } from '@/hooks/useAsyncResource';

/** Estado de navegación de los enlaces que salen del propio listado: cerrar es volver atrás. */
export const FROM_LIST = { fromList: true };

export type DetailStatus = 'closed' | 'loading' | 'open' | 'missing' | 'server';

/**
 * El detalle que pide la URL (`/noticias/:id?`): usa el registro del listado si ya está y, si no,
 * lo pide por id o slug. Abrir y cerrar no desmonta el listado, así conserva filtros y página.
 */
export function useContentDetail<T extends Addressable>(listPath: string, items: T[], fetcher: (idOrSlug: string) => Promise<T>) {
  const { id: param } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const listed = param ? findByIdOrSlug(items, param) : undefined;
  const remote = useAsyncResource(
    () => (param && !listed ? fetcher(encodeURIComponent(param)) : Promise.resolve(null)),
    [param, Boolean(listed)]
  );

  const item = !param ? null : (listed ?? (remote.isLoading ? null : remote.data));
  let status: DetailStatus = 'closed';
  if (param) {
    if (item) status = 'open';
    else if (!remote.isLoading && remote.error) status = detailErrorKind(remote.error);
    else status = 'loading';
  }

  const close = () => {
    if ((state as typeof FROM_LIST | null)?.fromList) navigate(-1);
    else navigate(listPath, { replace: true });
  };

  return { item, status, close, retry: remote.reload };
}
