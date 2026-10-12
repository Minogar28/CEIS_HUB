import axios from 'axios';
import type { ApiErrorBody } from '@/types/api.types';

/** Error normalizado: toda la app maneja este tipo, nunca el AxiosError crudo. */
export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly fields?: Record<string, string>;

  constructor(message: string, status: number, code?: string, fields?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }

  /** true cuando el servidor no respondió (caído, CORS, sin red). */
  get isNetworkError(): boolean {
    return this.status === 0;
  }
}

/** Convierte cualquier excepción en un ApiError con un mensaje presentable al usuario. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return new ApiError(
        'No se pudo conectar con el servidor. Verifica tu conexión e inténtalo de nuevo.',
        0,
        'NETWORK_ERROR'
      );
    }

    const body = error.response.data as ApiErrorBody | undefined;
    const fallbackByStatus: Record<number, string> = {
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

    return new ApiError(
      body?.message || fallbackByStatus[error.response.status] || 'Ocurrió un error inesperado.',
      error.response.status,
      body?.code,
      body?.fields
    );
  }

  if (error instanceof Error) return new ApiError(error.message, 0);

  return new ApiError('Ocurrió un error inesperado.', 0);
}
