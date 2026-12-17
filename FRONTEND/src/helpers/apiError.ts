import type { ApiErrorBody } from '@/types/api.types';

/** Error normalizado: toda la app maneja este tipo, nunca el error crudo de fetch. */
export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly fields?: Record<string, string>;
  readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    status: number,
    code?: string,
    fields?: Record<string, string>,
    details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
    this.details = details;
  }

  /** true cuando el servidor no respondió (caído, CORS, sin red). */
  get isNetworkError(): boolean {
    return this.status === 0;
  }
}

const FALLBACK_BY_STATUS: Record<number, string> = {
  400: 'La solicitud contiene datos inválidos.',
  401: 'Tu sesión expiró. Inicia sesión nuevamente.',
  403: 'No tienes permisos para realizar esta acción.',
  404: 'El recurso solicitado no existe.',
  409: 'El registro ya existe o está en conflicto con otro.',
  413: 'El archivo es demasiado grande.',
  422: 'Revisa los campos del formulario.',
  500: 'Ocurrió un error en el servidor. Inténtalo más tarde.',
  // 502/503/504 llegan cuando el backend está caído detrás del proxy
  502: 'El servidor no está disponible en este momento. Inténtalo más tarde.',
  503: 'El servidor no está disponible en este momento. Inténtalo más tarde.',
  504: 'El servidor tardó demasiado en responder. Inténtalo más tarde.',
};

/** Construye el ApiError de una respuesta HTTP !ok (status + body del backend). */
export function apiErrorFromResponse(status: number, body?: ApiErrorBody): ApiError {
  return new ApiError(
    body?.message || FALLBACK_BY_STATUS[status] || 'Ocurrió un error inesperado.',
    status,
    body?.code,
    body?.fields,
    body?.details
  );
}

/** Convierte cualquier excepción en un ApiError con un mensaje presentable al usuario. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  // AbortController dispara AbortError al cumplirse el timeout del request
  if (error instanceof DOMException && error.name === 'AbortError') {
    return new ApiError('La solicitud tardó demasiado. Inténtalo de nuevo.', 0, 'TIMEOUT');
  }

  // fetch solo rechaza ante fallos de red (servidor caído, CORS, sin conexión)
  if (error instanceof TypeError) {
    return new ApiError(
      'No se pudo conectar con el servidor. Verifica tu conexión e inténtalo de nuevo.',
      0,
      'NETWORK_ERROR'
    );
  }

  if (error instanceof Error) return new ApiError(error.message, 0);

  return new ApiError('Ocurrió un error inesperado.', 0);
}
