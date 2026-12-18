import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { request } from '@/services/http';
import { SESSION_EXPIRED_EVENT } from '@/services/session';

const json = (status: number, body: unknown = {}) => new Response(status === 204 ? null : JSON.stringify(body), { status });
const calls = (mock: ReturnType<typeof vi.fn>) => mock.mock.calls.map(([url]) => String(url));

describe('renovación de la sesión', () => {
  const expired = vi.fn();
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('localStorage', { removeItem: vi.fn(), getItem: () => null, setItem: vi.fn() });
    vi.stubGlobal('window', { dispatchEvent: (e: Event) => expired(e.type) });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    expired.mockClear();
  });

  it('ante un 401 renueva una vez y repite la petición', async () => {
    fetchMock.mockResolvedValueOnce(json(401)).mockResolvedValueOnce(json(204)).mockResolvedValueOnce(json(200, { ok: 1 }));
    await expect(request({ url: '/news' })).resolves.toEqual({ ok: 1 });
    expect(calls(fetchMock)).toEqual(['/api/news', '/api/auth/refresh', '/api/news']);
    expect(fetchMock.mock.calls[0][1].credentials).toBe('include');
  });

  it('peticiones simultáneas comparten la renovación', async () => {
    let renewed = false;
    fetchMock.mockImplementation(async (url: string) => {
      if (url.endsWith('/refresh')) {
        renewed = true;
        return json(204);
      }
      return renewed ? json(200, { ok: 1 }) : json(401);
    });
    await Promise.all([request({ url: '/a' }), request({ url: '/b' }), request({ url: '/c' })]);
    expect(calls(fetchMock).filter((u) => u.endsWith('/refresh'))).toHaveLength(1);
  });

  it('si la sesión venció avisa y repite como visitante (contenido público)', async () => {
    fetchMock.mockResolvedValueOnce(json(401)).mockResolvedValueOnce(json(401)).mockResolvedValueOnce(json(200, { publico: true }));
    await expect(request({ url: '/news' })).resolves.toEqual({ publico: true });
    expect(expired).toHaveBeenCalledWith(SESSION_EXPIRED_EVENT);
  });

  it('si el servidor no responde al renovar, conserva la sesión', async () => {
    fetchMock.mockResolvedValueOnce(json(401)).mockRejectedValueOnce(new TypeError('red'));
    await expect(request({ url: '/users' })).rejects.toMatchObject({ status: 401 });
    expect(expired).not.toHaveBeenCalled();
  });

  it('credenciales incorrectas no intentan renovar', async () => {
    fetchMock.mockResolvedValueOnce(json(401, { message: 'Credenciales inválidas' }));
    await expect(request({ method: 'POST', url: '/auth/login', data: {} })).rejects.toMatchObject({ message: 'Credenciales inválidas' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
