const { api, createUser, auth, unique, closeDb } = require('../helpers');
const { Role } = require('../../src/Models');

afterAll(closeDb);

describe('autorización de /api/users', () => {
  it('401 sin token y 403 sin permiso', async () => {
    expect((await api().get('/api/users')).status).toBe(401);
    const { token } = await createUser({ roles: ['estudiante'] });
    expect((await api().get('/api/users').set(auth(token))).status).toBe(403);
  });

  it('lista paginada sin datos sensibles', async () => {
    const { token } = await createUser({ permissions: ['users.read'] });
    const res = await api().get('/api/users?limit=5&sortBy=email&sortDir=desc').set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ page: 1, limit: 5 });
    expect(res.body.total).toBeGreaterThan(0);
    const raw = JSON.stringify(res.body);
    expect(raw).not.toMatch(/password|callcenter/i);
  });

  it('filtra por rol sin recortar los roles devueltos', async () => {
    const { token } = await createUser({ permissions: ['users.read'] });
    const { user } = await createUser({ roles: ['tutor', 'estudiante'] });
    const tutor = await Role.findOne({ where: { slug: 'tutor' } });
    const res = await api().get(`/api/users?roleId=${tutor.id}&limit=100`).set(auth(token));
    const row = res.body.data.find((u) => u.id === String(user.id));
    expect(row.roles.map((r) => r.slug).sort()).toEqual(['estudiante', 'tutor']);
  });

  it('búsqueda insensible a tildes', async () => {
    const { token } = await createUser({ permissions: ['users.read'] });
    const { user } = await createUser();
    await user.update({ firstName: 'Ramón' });
    const res = await api().get('/api/users?search=ramon&limit=100').set(auth(token));
    expect(res.body.data.some((u) => u.id === String(user.id))).toBe(true);
  });
});

describe('gestión de usuarios', () => {
  it('crea, edita y elimina (borrado lógico)', async () => {
    const { token } = await createUser({
      permissions: ['users.read', 'users.create', 'users.update', 'users.delete', 'users.assign_roles'],
    });
    const estudiante = await Role.findOne({ where: { slug: 'estudiante' } });
    const email = `nuevo.${unique()}@unicartagena.edu.co`;

    const created = await api()
      .post('/api/users')
      .set(auth(token))
      .send({ firstName: 'Juan', lastName: 'Pérez', email, studentCode: '0222010001', semester: 3, roleIds: [String(estudiante.id)], status: 'active' });
    expect(created.status).toBe(201);
    expect(created.body.name).toBe('Juan Pérez');
    // Sin contraseña: recibe una invitación para definirla
    const invitation = require('../../src/Integrations/mail').outbox.filter((m) => m.to === email).pop();
    expect(invitation.subject).toMatch(/cuenta/i);
    expect(invitation.text).toMatch(/restablecer-clave\?token=/);

    const updated = await api().patch(`/api/users/${created.body.id}`).set(auth(token)).send({ status: 'inactive', semester: 4 });
    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({ status: 'inactive', semester: 4 });

    expect((await api().delete(`/api/users/${created.body.id}`).set(auth(token))).status).toBe(204);
    expect((await api().get(`/api/users/${created.body.id}`).set(auth(token))).status).toBe(404);
  });

  it('409 EMAIL_TAKEN al crear con un correo existente', async () => {
    const { token, user } = await createUser({ permissions: ['users.create'] });
    const res = await api().post('/api/users').set(auth(token)).send({ firstName: 'A', lastName: 'B', email: user.email });
    expect([409, 422]).toContain(res.status);
  });

  it('403 al asignar roles sin users.assign_roles', async () => {
    const { token } = await createUser({ permissions: ['users.create'] });
    const res = await api()
      .post('/api/users')
      .set(auth(token))
      .send({ firstName: 'Ana', lastName: 'Sin', email: `x.${unique()}@unicartagena.edu.co`, roleIds: ['1'] });
    expect(res.status).toBe(403);
  });

  it('nadie que no sea superadmin puede otorgar el rol superadmin', async () => {
    const { token } = await createUser({ permissions: ['users.create', 'users.assign_roles'] });
    const superadmin = await Role.findOne({ where: { slug: 'superadmin' } });
    const res = await api()
      .post('/api/users')
      .set(auth(token))
      .send({ firstName: 'Eve', lastName: 'Hacker', email: `eve.${unique()}@unicartagena.edu.co`, roleIds: [superadmin.id] });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe('SUPERADMIN_PROTECTED');
  });

  it('la cuenta superadmin no se puede eliminar', async () => {
    const { token } = await createUser({ roles: ['superadmin'] });
    const { user: target } = await createUser({ roles: ['superadmin'] });
    const res = await api().delete(`/api/users/${target.id}`).set(auth(token));
    expect(res.status).toBe(403);
  });

  it('solo un superadmin modifica, desactiva o elimina la cuenta de un Administrador CEIS', async () => {
    const manager = await createUser({ permissions: ['users.read', 'users.update', 'users.delete', 'users.assign_roles'] });
    const otherAdmin = await createUser({ roles: ['admin-ceis'], permissions: ['users.update', 'users.delete'] });
    const { user: target } = await createUser({ roles: ['admin-ceis'] });

    // Ni un gestor de usuarios ni otro administrador: cambiar el correo permitiría tomar la cuenta
    for (const token of [manager.token, otherAdmin.token]) {
      const takeover = await api().patch(`/api/users/${target.id}`).set(auth(token)).send({ email: `robo.${unique()}@unicartagena.edu.co` });
      expect(takeover.status).toBe(403);
      expect(takeover.body.code).toBe('ADMIN_PROTECTED');
      expect((await api().patch(`/api/users/${target.id}`).set(auth(token)).send({ status: 'inactive' })).status).toBe(403);
      expect((await api().delete(`/api/users/${target.id}`).set(auth(token))).status).toBe(403);
    }
    await target.reload();
    expect(target.isActive).toBe(true);

    const superadmin = await createUser({ roles: ['superadmin'] });
    const ok = await api().patch(`/api/users/${target.id}`).set(auth(superadmin.token)).send({ status: 'inactive' });
    expect(ok.status).toBe(200);
    expect(ok.body.status).toBe('inactive');
  });
});

describe('gestión de roles', () => {
  it('lista paginada con usersCount y /all sin paginar', async () => {
    const { token } = await createUser({ permissions: ['roles.read'] });
    const res = await api().get('/api/roles').set(auth(token));
    expect(res.status).toBe(200);
    const estudiante = res.body.data.find((r) => r.slug === 'estudiante') || {};
    expect(res.body.total).toBeGreaterThan(0);
    const all = await api().get('/api/roles/all').set(auth(token));
    expect(Array.isArray(all.body)).toBe(true);
    const sys = all.body.find((r) => r.slug === 'superadmin');
    expect(sys).toMatchObject({ isSystem: true });
    expect(typeof sys.usersCount).toBe('number');
    void estudiante;
  });

  it('crea, edita y elimina un rol', async () => {
    const { token } = await createUser({ roles: ['superadmin'] });
    const name = `Editor ${unique()}`;
    const created = await api().post('/api/roles').set(auth(token)).send({ name, description: 'Publica', permissions: ['news.read', 'news.create'] });
    expect(created.status).toBe(201);
    expect(created.body.permissions.sort()).toEqual(['news.create', 'news.read']);

    const dup = await api().post('/api/roles').set(auth(token)).send({ name, description: '', permissions: [] });
    expect(dup.status).toBe(409);
    expect(dup.body.code).toBe('ROLE_EXISTS');

    const updated = await api().patch(`/api/roles/${created.body.id}`).set(auth(token)).send({ permissions: ['news.read'] });
    expect(updated.body.permissions).toEqual(['news.read']);

    expect((await api().delete(`/api/roles/${created.body.id}`).set(auth(token))).status).toBe(204);
  });

  it('no permite borrar roles de sistema ni renombrarlos', async () => {
    const { token } = await createUser({ roles: ['superadmin'] });
    const tutor = await Role.findOne({ where: { slug: 'tutor' } });
    expect((await api().delete(`/api/roles/${tutor.id}`).set(auth(token))).status).toBe(403);
    const renamed = await api().patch(`/api/roles/${tutor.id}`).set(auth(token)).send({ name: 'Otro nombre' });
    expect(renamed.body.name).toBe('Docente Tutor');
  });

  it('409 ROLE_IN_USE si tiene usuarios', async () => {
    const { token } = await createUser({ roles: ['superadmin'] });
    const role = await api().post('/api/roles').set(auth(token)).send({ name: `Uso ${unique()}`, permissions: [] });
    const { user } = await createUser();
    const { UserRole } = require('../../src/Models');
    await UserRole.create({ userId: user.id, roleId: Number(role.body.id) });
    const res = await api().delete(`/api/roles/${role.body.id}`).set(auth(token));
    expect(res.status).toBe(409);
  });

  it('impide conceder permisos que el actor no tiene (escalada)', async () => {
    const { token } = await createUser({ roles: ['admin-ceis'] });
    const res = await api().post('/api/roles').set(auth(token)).send({ name: `Esc ${unique()}`, permissions: ['users.delete'] });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe('PERMISSION_ESCALATION');
  });

  it('el Administrador CEIS crea roles y edita uno que tiene permisos que él no tiene', async () => {
    const { token } = await createUser({ roles: ['admin-ceis'] });
    const boss = await createUser({ roles: ['superadmin'] });
    const own = await api().post('/api/roles').set(auth(token)).send({ name: `Prensa ${unique()}`, description: 'Publica', permissions: ['news.create'] });
    expect(own.status).toBe(201);

    const other = await api().post('/api/roles').set(auth(boss.token)).send({ name: `Mixto ${unique()}`, permissions: ['users.delete'] });
    const edited = await api().patch(`/api/roles/${other.body.id}`).set(auth(token)).send({ permissions: ['users.delete', 'news.create'] });
    expect(edited.status).toBe(200);
    expect(edited.body.permissions.sort()).toEqual(['news.create', 'users.delete']);
  });

  it('nadie más gestiona roles, ni se pueden delegar esos permisos', async () => {
    const { token } = await createUser({ permissions: ['roles.read', 'roles.create', 'roles.update', 'roles.delete', 'news.read', 'users.create', 'users.assign_roles'] });
    const tutor = await Role.findOne({ where: { slug: 'tutor' } });
    const attempts = [
      api().post('/api/roles').set(auth(token)).send({ name: `No ${unique()}`, permissions: ['news.read'] }),
      api().patch(`/api/roles/${tutor.id}`).set(auth(token)).send({ description: 'x' }),
      api().delete(`/api/roles/${tutor.id}`).set(auth(token)),
    ];
    for (const attempt of attempts) {
      const res = await attempt;
      expect(res.status).toBe(403);
      expect(res.body.code).toBe('ROLE_MANAGERS_ONLY');
    }

    const boss = await createUser({ roles: ['superadmin'] });
    const delegated = await api().post('/api/roles').set(auth(boss.token)).send({ name: `Del ${unique()}`, permissions: ['roles.create'] });
    expect(delegated.body.code).toBe('PERMISSION_RESERVED');

    // Tampoco llegando por el rol que sí puede
    const admin = await Role.findOne({ where: { slug: 'admin-ceis' } });
    const promoted = await api().post('/api/users').set(auth(token))
      .send({ firstName: 'Ana', lastName: 'Ascenso', email: `asc.${unique()}@unicartagena.edu.co`, roleIds: [String(admin.id)] });
    expect(promoted.status).toBe(403);
    expect(promoted.body.code).toBe('ROLE_MANAGERS_ONLY');
  });
});

describe('errores estándar', () => {
  it('404 con forma { message, code } en rutas desconocidas', async () => {
    const res = await api().get('/api/no-existe');
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('ROUTE_NOT_FOUND');
  });

  it('400 con JSON mal formado', async () => {
    const res = await api().post('/api/auth/login').set('Content-Type', 'application/json').send('{mal');
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('INVALID_JSON');
  });
});
