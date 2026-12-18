const { DailyVisit } = require('../../src/Models');
const { toDateOnly, addDays } = require('../../src/Shared/calendarDate');
const { api, createUser, auth, unique, closeDb } = require('../helpers');

afterAll(closeDb);

const view = (module, session, token) => {
  const req = api().post('/api/analytics/views');
  if (token) req.set(auth(token));
  return req.send({ module, session });
};
const newSession = () => `sesion-${unique()}${unique()}`;
const count = async (module, role) => {
  const row = await DailyVisit.findOne({ where: { date: toDateOnly(), module, role } });
  return row ? { views: row.views, sessions: row.sessions } : { views: 0, sessions: 0 };
};

describe('analítica de visitas', () => {
  it('suma por módulo y rol, sin repetir la misma sesión', async () => {
    const before = { news: await count('news', 'visitante'), total: await count('total', 'visitante') };
    const session = newSession();
    expect((await view('news', session)).status).toBe(204);
    await view('news', session); // recarga inmediata: no cuenta
    await view('events', session);
    await view('news', newSession());

    const news = await count('news', 'visitante');
    expect(news.views - before.news.views).toBe(2);
    expect(news.sessions - before.news.sessions).toBe(2);
    const total = await count('total', 'visitante');
    expect(total.views - before.total.views).toBe(3);
    expect(total.sessions - before.total.sessions).toBe(2);
  });

  it('usa el rol de mayor responsabilidad de la cuenta', async () => {
    const before = await count('about', 'tutor');
    const { token } = await createUser({ roles: ['estudiante', 'tutor'] });
    await view('about', newSession(), token);
    expect((await count('about', 'tutor')).views - before.views).toBe(1);
  });

  it('no guarda nada que identifique a la persona', () => {
    expect(Object.keys(DailyVisit.getAttributes()).sort()).toEqual(['companyId', 'date', 'module', 'role', 'sessions', 'views']);
  });

  it('rechaza módulos desconocidos y sesiones mal formadas', async () => {
    expect((await view('/admin?x=1', newSession())).status).toBe(422);
    expect((await view('news', 'x')).status).toBe(422);
  });

  it('el resumen exige analytics.read y rellena los días sin visitas', async () => {
    const reader = await createUser({ roles: ['admin-ceis'] });
    expect((await api().get('/api/analytics/summary').set(auth(reader.token))).status).toBe(403);

    const { token } = await createUser({ roles: ['superadmin'] });
    const today = toDateOnly();
    const res = await api().get(`/api/analytics/summary?from=${addDays(today, -6)}&to=${today}`).set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.daily).toHaveLength(7);
    expect(res.body.daily[0]).toEqual({ date: addDays(today, -6), views: 0, sessions: 0 });
    expect(res.body.totals.views).toBe(res.body.daily.reduce((a, d) => a + d.views, 0));
    expect(res.body.modules.map((m) => m.module)).not.toContain('total');
    expect(res.body.roles.find((r) => r.role === 'visitante').label).toBe('Visitante');

    expect((await api().get('/api/analytics/summary?from=2026-02-01&to=2026-01-01').set(auth(token))).status).toBe(422);
    expect((await api().get('/api/analytics/summary?from=2020-01-01&to=2026-01-01').set(auth(token))).status).toBe(422);
  });
});
