const jwt = require('jsonwebtoken');
const config = require('../../src/Config');
const { Session } = require('../../src/Models');
const { ROTATION_GRACE_MS } = require('../../src/Services/Session');
const { api, createUser, cookieValue, closeDb, PASSWORD } = require('../helpers');

afterAll(closeDb);

const ORIGIN = 'http://localhost:5173';
const login = async (user) => api().post('/api/auth/login').send({ email: user.email, password: PASSWORD });
const access = (res) => `ceis_access=${cookieValue(res, 'ceis_access')}`;
const refreshCookie = (res) => `ceis_refresh=${cookieValue(res, 'ceis_refresh')}`;
const refresh = (cookie) => api().post('/api/auth/refresh').set('Cookie', cookie);

describe('sesión en cookies', () => {
  it('login deja cookies HttpOnly y SameSite, y el cuerpo no trae tokens', async () => {
    const { user } = await createUser();
    const res = await login(user);
    expect(Object.keys(res.body)).toEqual(['user']);
    const cookies = res.headers['set-cookie'];
    expect(cookies).toHaveLength(2);
    cookies.forEach((c) => expect(c).toMatch(/HttpOnly/));
    cookies.forEach((c) => expect(c).toMatch(/SameSite=Strict/));
    expect(cookies.find((c) => c.startsWith('ceis_refresh='))).toMatch(/Path=\/api\/auth/);

    const me = await api().get('/api/auth/me').set('Cookie', access(res));
    expect(me.status).toBe(200);
    expect(me.body.id).toBe(String(user.id));
  });

  it('con cookie rechaza escrituras desde otro sitio (CSRF)', async () => {
    const { user } = await createUser({ permissions: ['news.create'] });
    const cookie = access(await login(user));
    const evil = await api().post('/api/news').set('Cookie', cookie).set('Origin', 'https://malicioso.example').send({});
    expect(evil.status).toBe(403);
    expect(evil.body.code).toBe('UNTRUSTED_ORIGIN');
    // Desde el sitio propio llega a la validación
    expect((await api().post('/api/news').set('Cookie', cookie).set('Origin', ORIGIN).send({})).status).toBe(422);
  });

  it('refresh rota el token; reutilizar uno viejo revoca la sesión', async () => {
    const { user } = await createUser();
    const first = await login(user);
    const second = await refresh(refreshCookie(first));
    expect(second.status).toBe(204);
    expect(cookieValue(second, 'ceis_refresh')).not.toBe(cookieValue(first, 'ceis_refresh'));

    // Otra pestaña que renueva a la vez: recibe acceso sin rotar de nuevo
    const sameTime = await refresh(refreshCookie(first));
    expect(sameTime.status).toBe(204);
    expect(cookieValue(sameTime, 'ceis_access')).toBeTruthy();
    expect(cookieValue(sameTime, 'ceis_refresh')).toBeNull();

    // Pasado el margen es una señal de robo
    await Session.update({ rotatedAt: new Date(Date.now() - ROTATION_GRACE_MS - 1000) }, { where: { userId: user.id } });
    expect((await refresh(refreshCookie(first))).status).toBe(401);
    expect((await refresh(refreshCookie(second))).status).toBe(401);
  });

  it('refresh sin sesión responde 401 y limpia las cookies', async () => {
    const res = await refresh('ceis_refresh=inventado');
    expect(res.status).toBe(401);
    expect(res.headers['set-cookie'].join()).toMatch(/ceis_access=;/);
  });

  it('logout invalida la sesión en el servidor', async () => {
    const { user } = await createUser();
    const session = await login(user);
    const out = await api().post('/api/auth/logout').set('Cookie', refreshCookie(session));
    expect(out.status).toBe(204);
    expect((await refresh(refreshCookie(session))).status).toBe(401);
  });

  it('cambiar la contraseña cierra las sesiones abiertas', async () => {
    const mail = require('../../src/Integrations/mail');
    const { user } = await createUser();
    const session = await login(user);
    await api().post('/api/auth/forgot-password').send({ email: user.email });
    const token = decodeURIComponent(mail.outbox.filter((m) => m.to === user.email).pop().text.match(/token=([^\s]+)/)[1]);
    await api().post('/api/auth/reset-password').send({ token, password: 'NuevaClave1' });
    expect((await refresh(refreshCookie(session))).status).toBe(401);
  });

  it('una cuenta desactivada no puede renovar', async () => {
    const { user } = await createUser();
    const session = await login(user);
    await user.update({ isActive: false });
    expect((await refresh(refreshCookie(session))).status).toBe(401);
  });

  it('en rutas públicas, una cookie vencida pide renovar en vez de degradar a visitante', async () => {
    const { user } = await createUser();
    const expired = jwt.sign({ sub: user.id }, config.auth.jwtSecret, { expiresIn: -10 });
    expect((await api().get('/api/news').set('Cookie', `ceis_access=${expired}`)).status).toBe(401);
    expect((await api().get('/api/news').set('Cookie', 'ceis_access=basura')).status).toBe(200);
    expect((await api().get('/api/news')).status).toBe(200);
  });
});
