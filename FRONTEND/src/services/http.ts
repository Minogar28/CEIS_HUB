import { API_URL } from '@/config/api';
import { ApiError, apiErrorFromResponse, toApiError } from '@/helpers/apiError';
import type { ApiErrorBody } from '@/types/api.types';
import { isCredentialRoute, renewSession } from './session';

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

const send = async (config: RequestConfig): Promise<Response> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeout ?? DEFAULT_TIMEOUT);

  try {
    return await fetch(buildUrl(config.url, config.params), {
      method: config.method ?? 'GET',
      headers: {
        ...(config.data !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...config.headers,
      },
      credentials: 'include', // la sesión viaja en cookies HttpOnly
      body: config.data !== undefined ? JSON.stringify(config.data) : undefined,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Con 401 renueva la sesión y repite la petición una vez. Si la sesión ya venció
 * también se repite: las rutas públicas responden a un visitante sin cookies.
 */
const sendWithRenewal = async (config: RequestConfig): Promise<Response> => {
  const response = await send(config);
  if (response.status !== 401 || isCredentialRoute(config.url)) return response;
  return (await renewSession()) === 'unavailable' ? response : send(config);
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
    const response = await sendWithRenewal(config);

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
    const response = await sendWithRenewal(config);

    if (!response.ok) {
      throw apiErrorFromResponse(response.status, await parseErrorBody(response));
    }

    return await response.blob();
  } catch (error) {
    throw toApiError(error);
  }
}

/** Subida multipart con progreso; como `request`, renueva la sesión si hace falta. */
export async function upload<T>(url: string, form: FormData, onProgress?: (percent: number) => void): Promise<T> {
  try {
    return await sendForm<T>(url, form, onProgress);
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401 || (await renewSession()) !== 'renewed') throw error;
    return sendForm<T>(url, form, onProgress);
  }
}

/** fetch no expone el progreso de subida: es la única operación con XMLHttpRequest. */
function sendForm<T>(url: string, form: FormData, onProgress?: (percent: number) => void): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', buildUrl(url));
    xhr.timeout = UPLOAD_TIMEOUT;

    xhr.withCredentials = true;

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
