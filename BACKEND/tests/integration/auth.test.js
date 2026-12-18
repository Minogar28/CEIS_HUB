const { api, createUser, auth, unique, closeDb, PASSWORD, cookieValue } = require('../helpers');
const mail = require('../../src/Integrations/mail');

afterAll(closeDb);

const registerPayload = () => ({
  firstName: 'Ana',
  lastName: 'Rodríguez',
  email: `ana.${unique()}@unicartagena.edu.co`,
  studentCode: '0222010145',
  semester: 2,
  password: 'Secreta123',
});

describe('POST /api/auth/register', () => {
  it('crea la cuenta con rol estudiante y devuelve { user } sin exponer el token', async () => {
    const payload = registerPayload();
    const res = await api().post('/api/auth/register').send(payload);
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ user: expect.any(Object) });
    expect(res.body.user).toMatchObject({
      firstName: 'Ana',
      lastName: 'Rodríguez',
      name: 'Ana Rodríguez',
      email: payload.email,
      studentCode: '0222010145',
      semester: 2,
      status: 'active',
      isSuperadmin: false,
    });
    expect(res.body.user.roles.map((r) => r.slug)).toEqual(['estudiante']);
    expect(res.body.user.permissions).toEqual(expect.arrayContaining(['seedbeds.read', 'documents.read']));
    expect(res.body.user).not.toHaveProperty('passwordHash');
  });

  it('409 EMAIL_TAKEN con fields.email si el correo ya existe', async () => {
    const payload = registerPayload();
    await api().post('/api/auth/register').send(payload);
    const res = await api().post('/api/auth/register').send(payload);
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('EMAIL_TAKEN');
    expect(res.body.fields.email).toBeDefined();
  });

  it('no confunde un usuario de otro dominio con la misma parte local', async () => {
    const local = `pedro${unique()}`;
    const { User } = require('../../src/Models');
    await User.create({ username: local, email: `${local}@otro.com`, passwordHash: 'x', companyId: 1 });
    const res = await api().post('/api/auth/register').send({ ...registerPayload(), email: `${local}@unicartagena.edu.co` });
    expect(res.status).toBe(201);
    expect(res.body.user.username).toBe(`${local}2`);
  });

  it('422 con fields si la contraseña no cumple la política', async () => {
    const res = await api().post('/api/auth/register').send({ ...registerPayload(), password: 'corta' });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.fields.password).toBeDefined();
  });

  it('422 si el correo no es del dominio institucional', async () => {
    const res = await api().post('/api/auth/register').send({ ...registerPayload(), email: `x${unique()}@gmail.com` });
    expect(res.status).toBe(422);
    expect(res.body.fields.email).toMatch(/institucional/);
  });

  it('400 si el honeypot viene lleno', async () => {
    const res = await api().post('/api/auth/register').send({ ...registerPayload(), website: 'spam' });
    expect(res.status).toBe(400);
  });

  it('ignora campos no permitidos (mass assignment)', async () => {
    const res = await api().post('/api/auth/register').send({ ...registerPayload(), isSuperadmin: true, roleIds: [1] });
    expect(res.status).toBe(201);
    expect(res.body.user.isSuperadmin).toBe(false);
    expect(res.body.user.roles.map((r) => r.slug)).toEqual(['estudiante']);
  });
});

describe('POST /api/auth/login', () => {
  it('acepta correo y devuelve permisos resueltos', async () => {
    const { user } = await createUser({ permissions: ['users.read'] });
    const res = await api().post('/api/auth/login').send({ email: user.email, password: PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body.user.permissions).toEqual(['users.read']);
  });

  it('401 INVALID_CREDENTIALS sin revelar si el correo existe', async () => {
    const { user } = await createUser();
    const wrong = await api().post('/api/auth/login').send({ email: user.email, password: 'Otra1234' });
    const missing = await api().post('/api/auth/login').send({ email: 'nadie@x.co', password: 'Otra1234' });
    expect(wrong.status).toBe(401);
    expect(missing.status).toBe(401);
    expect(wrong.body).toEqual(missing.body);
  });

  it('403 ACCOUNT_INACTIVE si la cuenta está desactivada', async () => {
    const { user } = await createUser({ active: false });
    const res = await api().post('/api/auth/login').send({ email: user.email, password: PASSWORD });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe('ACCOUNT_INACTIVE');
  });
});

describe('GET /api/auth/me', () => {
  it('401 sin token', async () => {
    expect((await api().get('/api/auth/me')).status).toBe(401);
  });

  it('401 con token inválido', async () => {
    expect((await api().get('/api/auth/me').set(auth('basura'))).status).toBe(401);
  });

  it('devuelve el usuario con permisos vigentes', async () => {
    const { user, token } = await createUser({ roles: ['tutor'] });
    const res = await api().get('/api/auth/me').set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(String(user.id));
    expect(res.body.permissions).toContain('seedbeds.manage_own');
  });

  it('401 si la cuenta se desactiva después de emitir el token', async () => {
    const { user, token } = await createUser();
    await user.update({ isActive: false });
    expect((await api().get('/api/auth/me').set(auth(token))).status).toBe(401);
  });
});

describe('recuperación de contraseña', () => {
  it('responde 200 igual exista o no el correo', async () => {
    const a = await api().post('/api/auth/forgot-password').send({ email: 'noexiste@unicartagena.edu.co' });
    const { user } = await createUser();
    const b = await api().post('/api/auth/forgot-password').send({ email: user.email });
    expect(a.status).toBe(200);
    expect(b.status).toBe(200);
    expect(a.body).toEqual(b.body);
  });

  it('restablece con el token del correo y lo invalida', async () => {
    const { user } = await createUser();
    await api().post('/api/auth/forgot-password').send({ email: user.email });
    const sent = mail.outbox.filter((m) => m.to === user.email).pop();
    const token = decodeURIComponent(sent.text.match(/token=([^\s]+)/)[1]);

    const ok = await api().post('/api/auth/reset-password').send({ token, password: 'NuevaClave1' });
    expect(ok.status).toBe(200);

    const login = await api().post('/api/auth/login').send({ email: user.email, password: 'NuevaClave1' });
    expect(login.status).toBe(200);

    const reused = await api().post('/api/auth/reset-password').send({ token, password: 'OtraClave12' });
    expect(reused.status).toBe(400);
    expect(reused.body.code).toBe('INVALID_TOKEN');
  });
});

describe('POST /api/auth/me/password', () => {
  const change = (token, body) => api().post('/api/auth/me/password').set(auth(token)).send(body);

  it('exige la contraseña actual y una nueva distinta y válida', async () => {
    const { token } = await createUser();
    expect((await api().post('/api/auth/me/password').send({})).status).toBe(401);

    const wrong = await change(token, { currentPassword: 'Otra1234', password: 'NuevaClave1' });
    expect(wrong.status).toBe(422);
    expect(wrong.body.fields.currentPassword).toBeDefined();
    expect((await change(token, { currentPassword: PASSWORD, password: 'corta' })).body.fields.password).toBeDefined();
    expect((await change(token, { currentPassword: PASSWORD, password: PASSWORD })).body.fields.password).toBeDefined();
  });

  it('cambia la clave, mantiene este navegador y cierra los demás', async () => {
    const { user } = await createUser();
    const login = (password) => api().post('/api/auth/login').send({ email: user.email, password });
    const refresh = (res) => api().post('/api/auth/refresh').set('Cookie', `ceis_refresh=${cookieValue(res, 'ceis_refresh')}`);
    const other = await login(PASSWORD);
    const here = await login(PASSWORD);

    const res = await change(cookieValue(here, 'ceis_access'), { currentPassword: PASSWORD, password: 'NuevaClave1' });
    expect(res.status).toBe(204);
    expect((await refresh(other)).status).toBe(401);
    expect((await refresh(res)).status).toBe(204);
    expect((await login(PASSWORD)).status).toBe(401);
    expect((await login('NuevaClave1')).status).toBe(200);
  });
});
