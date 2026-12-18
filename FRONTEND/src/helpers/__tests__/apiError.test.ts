import { describe, expect, it } from 'vitest';
import { ApiError, apiErrorFromResponse, toApiError } from '../apiError';

describe('apiErrorFromResponse', () => {
  it('conserva message, code y fields del backend', () => {
    const error = apiErrorFromResponse(422, {
      message: 'Datos inválidos',
      code: 'VALIDATION_ERROR',
      fields: { 'author.name': 'Indica el autor' },
    });
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(422);
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.fields).toEqual({ 'author.name': 'Indica el autor' });
  });

  it('usa un mensaje por estado cuando el body no trae uno', () => {
    expect(apiErrorFromResponse(403).message).toMatch(/permisos/);
    expect(apiErrorFromResponse(418).message).toMatch(/inesperado/);
  });
});

describe('toApiError', () => {
  it('devuelve el mismo ApiError', () => {
    const original = new ApiError('x', 409, 'EVENT_FULL');
    expect(toApiError(original)).toBe(original);
  });

  it('traduce fallos de red y timeouts', () => {
    expect(toApiError(new TypeError('Failed to fetch')).isNetworkError).toBe(true);
    expect(toApiError(new DOMException('aborted', 'AbortError')).code).toBe('TIMEOUT');
  });
});
