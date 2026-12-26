/** Contenido que se puede abrir por su propia dirección (noticias y eventos). */
export interface Addressable {
  id: string;
  slug?: string;
}

export const detailPath = (listPath: string, item: Addressable): string => `${listPath}/${item.slug || item.id}`;

export const findByIdOrSlug = <T extends Addressable>(items: T[], param: string): T | undefined =>
  items.find((item) => item.slug === param || item.id === param);

/** 4xx: el enlace no lleva a nada. Red o 5xx: se puede reintentar. */
export const detailErrorKind = (error: { status: number }): 'missing' | 'server' =>
  error.status >= 400 && error.status < 500 ? 'missing' : 'server';
