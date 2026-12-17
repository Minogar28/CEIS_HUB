const { api, createUser, auth, closeDb } = require('../helpers');

afterAll(closeDb);

let manager;
beforeAll(async () => {
  manager = await createUser({ permissions: ['ceis_members.read', 'ceis_members.create', 'ceis_members.update', 'ceis_members.delete'] });
  // Las pruebas de integrantes necesitan un periodo vigente
  await api().post('/api/ceis/board-periods').set(auth(manager.token)).send({ name: `Periodo base ${Date.now()}`, startDate: '2025-01-01', isCurrent: true });
});

const payload = {
  name: 'Manuel Francisco Amell Gil',
  role: 'Presidente',
  semester: 7,
  email: 'mamellg@unicartagena.edu.co',
  bio: 'Estudiante de Ingeniería de Sistemas',
  githubUrl: 'https://github.com/ManuelAmell',
  isExecutive: true,
};

describe('/api/ceis/board-members', () => {
  it('CRUD completo con permisos y lectura pública', async () => {
    const { token } = await createUser({ permissions: ['ceis_members.read', 'ceis_members.create', 'ceis_members.update', 'ceis_members.delete'] });

    const created = await api().post('/api/ceis/board-members').set(auth(token)).send(payload);
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ name: payload.name, isExecutive: true, githubUrl: payload.githubUrl });
    expect(created.body.id).toEqual(expect.any(String));

    const publicList = await api().get('/api/ceis/board-members');
    expect(publicList.status).toBe(200);
    expect(publicList.body.some((m) => m.id === created.body.id)).toBe(true);

    const updated = await api().patch(`/api/ceis/board-members/${created.body.id}`).set(auth(token)).send({ role: 'Vicepresidente', avatar: '' });
    expect(updated.body.role).toBe('Vicepresidente');

    const detail = await api().get(`/api/ceis/board-members/${created.body.id}`).set(auth(token));
    expect(detail.body.role).toBe('Vicepresidente');

    expect((await api().delete(`/api/ceis/board-members/${created.body.id}`).set(auth(token))).status).toBe(204);
    expect((await api().get(`/api/ceis/board-members/${created.body.id}`).set(auth(token))).status).toBe(404);
  });

  it('422 VALIDATION_ERROR con fields name/role/email', async () => {
    const { token } = await createUser({ permissions: ['ceis_members.create'] });
    const res = await api().post('/api/ceis/board-members').set(auth(token)).send({ semester: 3, email: 'no-es-correo' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(Object.keys(res.body.fields)).toEqual(expect.arrayContaining(['name', 'role', 'email']));
  });

  it('401/403 en escritura sin sesión o sin permiso', async () => {
    expect((await api().post('/api/ceis/board-members').send(payload)).status).toBe(401);
    const { token } = await createUser({ roles: ['estudiante'] });
    expect((await api().post('/api/ceis/board-members').set(auth(token)).send(payload)).status).toBe(403);
  });
});

describe('/api/ceis/board-periods', () => {
  it('solo un periodo vigente; en público solo se ven los activos del vigente', async () => {
    const t = auth(manager.token);
    const old = await api().post('/api/ceis/board-periods').set(t).send({ name: `Viejo ${Date.now()}`, startDate: '2020-01-01', endDate: '2020-12-31' });
    expect(old.status).toBe(201);
    const current = await api().post('/api/ceis/board-periods').set(t).send({ name: `Vigente ${Date.now()}`, startDate: '2026-01-01', isCurrent: true });
    expect(current.status).toBe(201);

    const periods = await api().get('/api/ceis/board-periods').set(t);
    expect(periods.body.filter((p) => p.isCurrent)).toHaveLength(1);
    expect(periods.body[0].id).toBe(current.body.id);

    const base = { role: 'Vocal', semester: 5, email: 'vocal@unicartagena.edu.co' };
    await api().post('/api/ceis/board-members').set(t).send({ ...base, name: 'Integrante Activo' });
    await api().post('/api/ceis/board-members').set(t).send({ ...base, name: 'Integrante Inactivo', isActive: false });
    await api().post('/api/ceis/board-members').set(t).send({ ...base, name: 'Integrante Antiguo', periodId: old.body.id });

    const publicNames = (await api().get('/api/ceis/board-members')).body.map((m) => m.name);
    expect(publicNames).toEqual(['Integrante Activo']);
    const all = await api().get(`/api/ceis/board-members?includeInactive=true`).set(t);
    expect(all.body.map((m) => m.name).sort()).toEqual(['Integrante Activo', 'Integrante Inactivo']);
    // Un visitante no puede pedir otro periodo ni inactivos
    const sneaky = await api().get(`/api/ceis/board-members?periodId=${old.body.id}&includeInactive=true`);
    expect(sneaky.body.map((m) => m.name)).toEqual(['Integrante Activo']);
    const oldList = await api().get(`/api/ceis/board-members?periodId=${old.body.id}`).set(t);
    expect(oldList.body.map((m) => m.name)).toEqual(['Integrante Antiguo']);

    const rep = await api().post('/api/ceis/semester-representatives').set(t).send({ semester: 10, shift: 'night', name: 'Rep Nocturno' });
    expect(rep.status).toBe(201);
    expect((await api().post('/api/ceis/semester-representatives').set(t).send({ semester: 11, shift: 'night', name: 'X Y Z' })).status).toBe(422);

    const pub = await api().get('/api/ceis/board-periods/current');
    expect(pub.body.period.id).toBe(current.body.id);
    expect(pub.body.members.map((m) => m.name)).toEqual(['Integrante Activo']);
    expect(pub.body.representatives).toEqual([expect.objectContaining({ name: 'Rep Nocturno', shift: 'night', semester: 10 })]);

    expect((await api().get('/api/ceis/board-periods')).status).toBe(401);
    const dup = await api().post('/api/ceis/board-periods').set(t).send({ name: current.body.name.toUpperCase(), startDate: '2026-01-01' });
    expect(dup.status).toBe(409);
    const badDates = await api().post('/api/ceis/board-periods').set(t).send({ name: `Malo ${Date.now()}`, startDate: '2026-05-01', endDate: '2026-01-01' });
    expect(badDates.status).toBe(422);

    // Borrar el periodo arrastra a sus integrantes
    expect((await api().delete(`/api/ceis/board-periods/${old.body.id}`).set(t)).status).toBe(204);
    expect((await api().get(`/api/ceis/board-members?periodId=${old.body.id}`).set(t)).status).toBe(404);
  });
});
