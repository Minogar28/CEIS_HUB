const { toDateOnly, addDays } = require('../../src/Shared/calendarDate');
const { api, createUser, auth, closeDb } = require('../helpers');

afterAll(closeDb);

describe('GET /api/audit', () => {
  it('solo para audit.read', async () => {
    expect((await api().get('/api/audit')).status).toBe(401);
    const { token } = await createUser({ roles: ['admin-ceis'] });
    expect((await api().get('/api/audit').set(auth(token))).status).toBe(403);
  });

  it('lista lo más reciente primero, con autor, filtros y búsqueda', async () => {
    const { user, token } = await createUser({ roles: ['superadmin'] });
    const res = await api().get('/api/audit?limit=5').set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.data[0]).toMatchObject({ action: 'auth.login', entity: 'users', user: { id: String(user.id), email: user.email } });
    expect(JSON.stringify(res.body)).not.toMatch(/password/i);

    const mine = await api().get(`/api/audit?search=${user.email}`).set(auth(token));
    expect(mine.body.total).toBe(1);

    const none = await api().get(`/api/audit?entity=users&to=${addDays(toDateOnly(), -1)}`).set(auth(token));
    expect(none.body.total).toBe(0);
    const today = await api().get(`/api/audit?entity=users&from=${toDateOnly()}&to=${toDateOnly()}`).set(auth(token));
    expect(today.body.total).toBeGreaterThan(0);

    const entities = await api().get('/api/audit/entities').set(auth(token));
    expect(entities.body).toContain('users');
  });
});
