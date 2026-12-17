import { API_URL } from '@/config/api';
import { ApiError, apiErrorFromResponse, toApiError } from '@/helpers/apiError';
import type { ApiErrorBody } from '@/types/api.types';

export const TOKEN_STORAGE_KEY = 'ceis_token';
export const USER_STORAGE_KEY = 'ceis_user';

const DEFAULT_TIMEOUT = 15000;
const UPLOAD_TIMEOUT = 120000;

export interface RequestConfig {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  url: string;
  data?: unknown;
  params?: object;
  headers?: Record<string, string>;
  timeout?: number;
}

const buildUrl = (url: string, params?: RequestConfig['params']): string => {
  const full = url.startsWith('http') ? url : `${API_URL}${url}`;
  if (!params) return full;
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) search.append(key, String(value));
  }
  const qs = search.toString();
  return qs ? `${full}?${qs}` : full;
};

const authHeaders = (): Record<string, string> => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
};

/** Equivalente al interceptor 401: limpia sesión y devuelve al login. */
const handleUnauthorized = (): void => {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
};

const send = async (config: RequestConfig): Promise<Response> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeout ?? DEFAULT_TIMEOUT);

  try {
    return await fetch(buildUrl(config.url, config.params), {
      method: config.method ?? 'GET',
      headers: {
        ...(config.data !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...authHeaders(),
        ...config.headers,
      },
      body: config.data !== undefined ? JSON.stringify(config.data) : undefined,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
};

const parseErrorBody = async (response: Response): Promise<ApiErrorBody | undefined> =>
  response.json().catch(() => undefined);

/**
 * Envoltorio único de los services: devuelve el body ya tipado y convierte
 * cualquier fallo en un ApiError. Ningún service debería usar fetch
 * directamente.
 */
export async function request<T>(config: RequestConfig): Promise<T> {
  try {
    const response = await send(config);

    if (response.status === 401) {
      handleUnauthorized();
      throw apiErrorFromResponse(401, await parseErrorBody(response));
    }
    if (!response.ok) {
      throw apiErrorFromResponse(response.status, await parseErrorBody(response));
    }
    if (response.status === 204) return undefined as T;

    return (await response.json()) as T;
  } catch (error) {
    throw toApiError(error);
  }
}

/** Descarga binaria autenticada (Drive proxy, reportes, etc.). */
export async function requestBlob(config: Omit<RequestConfig, 'data'>): Promise<Blob> {
  try {
    const response = await send(config);

    if (response.status === 401) {
      handleUnauthorized();
      throw apiErrorFromResponse(401);
    }
    if (!response.ok) {
      throw apiErrorFromResponse(response.status, await parseErrorBody(response));
    }

    return await response.blob();
  } catch (error) {
    throw toApiError(error);
  }
}

/**
 * Subida multipart con progreso. fetch no expone progreso de subida, por eso
 * esta única operación usa XMLHttpRequest — no requiere dependencias.
 */
export function upload<T>(
  url: string,
  form: FormData,
  onProgress?: (percent: number) => void
): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', buildUrl(url));
    xhr.timeout = UPLOAD_TIMEOUT;

    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);

    xhr.upload.onprogress = (event) => {
      if (onProgress && event.total) {
        onProgress(Math.round((event.loaded * 100) / event.total));
      }
    };

    xhr.onload = () => {
      let body: ApiErrorBody | undefined;
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        body = undefined;
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(body as T);
      } else {
        if (xhr.status === 401) handleUnauthorized();
        reject(apiErrorFromResponse(xhr.status, body));
      }
    };
    xhr.onerror = () =>
      reject(
        new ApiError(
          'No se pudo conectar con el servidor. Verifica tu conexión e inténtalo de nuevo.',
          0,
          'NETWORK_ERROR'
        )
      );
    xhr.ontimeout = () =>
      reject(new ApiError('La subida tardó demasiado. Inténtalo de nuevo.', 0, 'TIMEOUT'));

    xhr.send(form);
  });
}

/** Descarga un Blob en el navegador con el nombre indicado. */
export function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
