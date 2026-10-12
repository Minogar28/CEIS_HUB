import axios, { type AxiosRequestConfig } from 'axios';
import { API_URL } from '@/config/api';
import { toApiError } from '@/helpers/apiError';

export const TOKEN_STORAGE_KEY = 'ceis_token';
export const USER_STORAGE_KEY = 'ceis_user';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Interceptor de peticiones: Inyectar token JWT si existe
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor de respuestas: Manejo de 401 (no autorizado)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Envoltorio único de los services: devuelve el body ya tipado y convierte
 * cualquier fallo en un ApiError. Ningún service debería usar `api` directamente
 * salvo que necesite opciones especiales (p. ej. onUploadProgress).
 */
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const response = await api.request<T>(config);
    return response.data;
  } catch (error) {
    throw toApiError(error);
  }
}

export default api;
