const { api, createUser, auth, unique, closeDb, cookieValue, PASSWORD } = require('../helpers');
const { ACCESS_COOKIE } = require('../../src/Shared/sessionCookies');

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
  studentCode: '0222010045',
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
    expect(Object.keys(res.body.fields)).toEqual(expect.arrayContaining(['name', 'role', 'email', 'studentCode']));
  });

  it('401/403 en escritura sin sesión o sin permiso', async () => {
    expect((await api().post('/api/ceis/board-members').send(payload)).status).toBe(401);
    const { token } = await createUser({ roles: ['estudiante'] });
    expect((await api().post('/api/ceis/board-members').set(auth(token)).send(payload)).status).toBe(403);
  });
});

describe('cuenta de cada integrante y representante', () => {
  const login = (email, password) => api().post('/api/auth/login').send({ email, password });

  it('crea la cuenta con el código como clave inicial, rol Miembro CEIS y cambio de clave obligatorio', async () => {
    const t = auth(manager.token);
    const email = `nuevo.${unique()}@unicartagena.edu.co`;
    const created = await api().post('/api/ceis/board-members').set(t)
      .send({ name: 'Ana María Pérez Gómez', role: 'Secretaria', semester: 4, email, studentCode: '0222011111' });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ accountCreated: true, hasAccount: true, studentCode: '0222011111' });

    expect((await login(email, 'otra-clave')).status).toBe(401);
    const session = await login(email, '0222011111');
    expect(session.status).toBe(200);
    expect(session.body.user).toMatchObject({ firstName: 'Ana María', lastName: 'Pérez Gómez', mustChangePassword: true, studentCode: '0222011111' });
    expect(session.body.user.roles.map((r) => r.slug)).toEqual(['miembro-ceis']);

    // El código estudiantil (la clave inicial) nunca sale en el listado público
    const publicList = (await api().get('/api/ceis/board-members')).body;
    expect(publicList.every((m) => m.studentCode === undefined && m.hasAccount === undefined)).toBe(true);

    const rep = await api().post('/api/ceis/semester-representatives').set(t)
      .send({ semester: 6, shift: 'day', name: 'Luis Díaz', email: `rep.${unique()}@unicartagena.edu.co`, studentCode: '0222012222' });
    expect(rep.status).toBe(201);
    expect(rep.body.accountCreated).toBe(true);
  });

  it('a una cuenta que ya existe solo le suma el rol, sin cambiar su clave', async () => {
    const existing = await createUser({ roles: ['estudiante'] });
    const created = await api().post('/api/ceis/board-members').set(auth(manager.token))
      .send({ name: 'Ya Registrado', role: 'Vocal', semester: 3, email: existing.user.email, studentCode: '0222013333' });
    expect(created.body.accountCreated).toBe(false);
    const session = await login(existing.user.email, PASSWORD);
    expect(session.status).toBe(200);
    expect(session.body.user.mustChangePassword).toBe(false);
    expect(session.body.user.roles.map((r) => r.slug).sort()).toEqual(['estudiante', 'miembro-ceis']);
    expect((await login(existing.user.email, '0222013333')).status).toBe(401);
  });

  it('un representante sale de una cuenta existente sin código; sin cuenta, el código es obligatorio', async () => {
    const t = auth(manager.token);
    const existing = await createUser({ roles: ['estudiante'] });
    const rep = { semester: 7, shift: 'night', name: 'Cuenta Existente' };
    const created = await api().post('/api/ceis/semester-representatives').set(t).send({ ...rep, email: existing.user.email });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ accountCreated: false, hasAccount: true, email: existing.user.email });
    const session = await login(existing.user.email, PASSWORD);
    expect(session.body.user.roles.map((r) => r.slug).sort()).toEqual(['estudiante', 'miembro-ceis']);

    const fresh = { ...rep, email: `sin.cuenta.${unique()}@unicartagena.edu.co` };
    const rejected = await api().post('/api/ceis/semester-representatives').set(t).send(fresh);
    expect(rejected.status).toBe(422);
    expect(rejected.body.fields.studentCode).toEqual(expect.any(String));
    // Tampoco al pasar el cargo a un correo que no tiene cuenta
    const moved = await api().patch(`/api/ceis/semester-representatives/${created.body.id}`).set(t).send({ email: fresh.email });
    expect(moved.status).toBe(422);
  });

  it('al cambiar la clave deja de pedirla', async () => {
    const email = `cambio.${unique()}@unicartagena.edu.co`;
    await api().post('/api/ceis/board-members').set(auth(manager.token))
      .send({ name: 'Pedro Ruiz', role: 'Vocal', semester: 2, email, studentCode: '0222014444' });
    const session = await login(email, '0222014444');
    const changed = await api().post('/api/auth/me/password').set(auth(cookieValue(session, ACCESS_COOKIE)))
      .send({ currentPassword: '0222014444', password: 'NuevaClave2026' });
    expect(changed.status).toBe(204);
    expect((await login(email, 'NuevaClave2026')).body.user.mustChangePassword).toBe(false);
  });
});

describe('cuentas desactivadas y rol Miembro CEIS', () => {
  const login = (email, password) => api().post('/api/auth/login').send({ email, password });
  const roleSlugs = async (user) => (await login(user.email, PASSWORD)).body.user.roles.map((r) => r.slug).sort();
  const addMember = (token, email, extra = {}) =>
    api().post('/api/ceis/board-members').set(auth(token))
      .send({ name: 'Persona Prueba', role: 'Vocal', semester: 3, email, studentCode: '0222015555', ...extra });

  it('sin permiso de usuarios, agregar a la Junta no reactiva una cuenta desactivada ni eliminada', async () => {
    const inactive = await createUser({ roles: ['estudiante'], active: false });
    const res = await addMember(manager.token, inactive.user.email);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ accountCreated: false, accountSkipped: 'inactive' });
    expect((await login(inactive.user.email, PASSWORD)).body.code).toBe('ACCOUNT_INACTIVE');

    const deleted = await createUser({ roles: ['estudiante'] });
    await deleted.user.destroy();
    expect((await addMember(manager.token, deleted.user.email)).body.accountSkipped).toBe('inactive');
    expect((await login(deleted.user.email, PASSWORD)).status).toBe(401);
  });

  it('con permiso de usuarios sí la reactiva', async () => {
    const admin = await createUser({ permissions: ['ceis_members.create', 'users.update'] });
    const inactive = await createUser({ roles: ['estudiante'], active: false });
    const res = await addMember(admin.token, inactive.user.email);
    expect(res.status).toBe(201);
    expect(res.body.accountSkipped).toBeUndefined();
    expect((await login(inactive.user.email, PASSWORD)).status).toBe(200);
  });

  it('quien sale de la Junta pierde el rol si ya no ocupa ningún cargo', async () => {
    const t = auth(manager.token);
    const { user } = await createUser({ roles: ['estudiante'] });
    const first = await addMember(manager.token, user.email);
    const second = await addMember(manager.token, user.email, { role: 'Tesorero' });
    expect(await roleSlugs(user)).toEqual(['estudiante', 'miembro-ceis']);

    // Le queda otro cargo: conserva el rol
    expect((await api().delete(`/api/ceis/board-members/${first.body.id}`).set(t)).status).toBe(204);
    expect(await roleSlugs(user)).toEqual(['estudiante', 'miembro-ceis']);

    // Desactivado del último cargo: lo pierde; reactivado, lo recupera al volver a vincular
    expect((await api().patch(`/api/ceis/board-members/${second.body.id}`).set(t).send({ isActive: false })).status).toBe(200);
    expect(await roleSlugs(user)).toEqual(['estudiante']);

    const third = await addMember(manager.token, user.email);
    expect(await roleSlugs(user)).toEqual(['estudiante', 'miembro-ceis']);
    expect((await api().delete(`/api/ceis/board-members/${third.body.id}`).set(t)).status).toBe(204);
    expect(await roleSlugs(user)).toEqual(['estudiante']);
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

    const base = { role: 'Vocal', semester: 5, email: 'vocal@unicartagena.edu.co', studentCode: '0222099001' };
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

    const rep = await api().post('/api/ceis/semester-representatives').set(t).send({ semester: 10, shift: 'night', name: 'Rep Nocturno', email: `rep.${unique()}@unicartagena.edu.co`, studentCode: '0222099002' });
    expect(rep.status).toBe(201);
    expect((await api().post('/api/ceis/semester-representatives').set(t).send({ semester: 11, shift: 'night', name: 'X Y Z', email: `x.${unique()}@unicartagena.edu.co`, studentCode: '0222099003' })).status).toBe(422);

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
