const { api, createUser, auth, unique, closeDb, PASSWORD, cookieValue, waitForMail } = require('../helpers');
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

const tokenFrom = (message) => decodeURIComponent(message.text.match(/token=([^\s]+)/)[1]);
const isVerification = (m) => /verificar-correo/.test(m.text);

/** Registra y confirma el correo; devuelve la respuesta de la verificación (con la sesión). */
const registerAndVerify = async (payload) => {
  const res = await api().post('/api/auth/register').send(payload);
  expect(res.status).toBe(201);
  const token = tokenFrom(await waitForMail(payload.email, isVerification));
  return api().post('/api/auth/verify-email').send({ token, password: payload.password });
};

describe('POST /api/auth/register', () => {
  it('crea la cuenta sin sesión y envía el enlace para confirmar el correo', async () => {
    const payload = registerPayload();
    const res = await api().post('/api/auth/register').send(payload);
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ message: expect.stringMatching(/correo/), email: payload.email });
    expect(res.headers['set-cookie']).toBeUndefined();
    const sent = await waitForMail(payload.email, isVerification);
    expect(sent.text).toMatch(/verificar-correo\?token=/);
  });

  it('sin confirmar el correo no puede entrar; al intentarlo se reenvía el enlace', async () => {
    const payload = registerPayload();
    await api().post('/api/auth/register').send(payload);
    const first = await waitForMail(payload.email, isVerification);

    const login = await api().post('/api/auth/login').send({ email: payload.email, password: payload.password });
    expect(login.status).toBe(403);
    expect(login.body.code).toBe('EMAIL_NOT_VERIFIED');
    expect(login.headers['set-cookie']).toBeUndefined();
    const resent = await waitForMail(payload.email, (m) => isVerification(m) && m !== first);
    // El enlace anterior deja de valer
    const old = await api().post('/api/auth/verify-email').send({ token: tokenFrom(first), password: payload.password });
    expect(old.status).toBe(400);
    expect(old.body.code).toBe('INVALID_TOKEN');

    // El enlace solo no basta: hay que saber la clave (protege a quien recibe un registro ajeno)
    const wrong = await api().post('/api/auth/verify-email').send({ token: tokenFrom(resent), password: 'Otra12345' });
    expect(wrong.status).toBe(422);

    const ok = await api().post('/api/auth/verify-email').send({ token: tokenFrom(resent), password: payload.password });
    expect(ok.status).toBe(200);
    expect(cookieValue(ok, 'ceis_access')).toBeTruthy();
    expect(ok.body.user).toMatchObject({
      firstName: 'Ana',
      lastName: 'Rodríguez',
      name: 'Ana Rodríguez',
      email: payload.email,
      studentCode: '0222010145',
      semester: 2,
      status: 'active',
      isSuperadmin: false,
    });
    expect(ok.body.user.roles.map((r) => r.slug)).toEqual(['estudiante']);
    expect(ok.body.user.permissions).toEqual(expect.arrayContaining(['seedbeds.read', 'documents.read']));
    expect(ok.body.user).not.toHaveProperty('passwordHash');

    expect((await api().post('/api/auth/login').send({ email: payload.email, password: payload.password })).status).toBe(200);
    const reused = await api().post('/api/auth/verify-email').send({ token: tokenFrom(resent), password: payload.password });
    expect(reused.status).toBe(400);
  });

  it('el enlace de verificación no sirve para restablecer la clave', async () => {
    const payload = registerPayload();
    await api().post('/api/auth/register').send(payload);
    const token = tokenFrom(await waitForMail(payload.email, isVerification));
    const res = await api().post('/api/auth/reset-password').send({ token, password: 'NuevaClave1' });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('INVALID_TOKEN');
  });

  it('el dueño del correo recupera una cuenta registrada por otro con «Olvidé mi clave»', async () => {
    const payload = registerPayload();
    await api().post('/api/auth/register').send(payload);
    await api().post('/api/auth/forgot-password').send({ email: payload.email });
    const reset = await waitForMail(payload.email, (m) => /restablecer-clave/.test(m.text));
    expect((await api().post('/api/auth/reset-password').send({ token: tokenFrom(reset), password: 'MiClave2026' })).status).toBe(200);
    expect((await api().post('/api/auth/login').send({ email: payload.email, password: payload.password })).status).toBe(401);
    expect((await api().post('/api/auth/login').send({ email: payload.email, password: 'MiClave2026' })).status).toBe(200);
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
    const res = await registerAndVerify({ ...registerPayload(), email: `${local}@unicartagena.edu.co` });
    expect(res.status).toBe(200);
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
    const res = await registerAndVerify({ ...registerPayload(), isSuperadmin: true, roleIds: [1] });
    expect(res.status).toBe(200);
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

  it('el hash de relleno tiene el mismo coste que las claves reales (sin diferencia de tiempo)', async () => {
    const bcrypt = require('bcryptjs');
    const config = require('../../src/Config');
    const spy = jest.spyOn(bcrypt, 'compare');
    try {
      await api().post('/api/auth/login').send({ email: `nadie.${unique()}@unicartagena.edu.co`, password: 'Otra1234' });
      const [, hash] = spy.mock.calls.pop();
      expect(bcrypt.getRounds(hash)).toBe(config.auth.bcryptRounds);
    } finally {
      spy.mockRestore();
    }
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

  it('con el correo caído responde igual exista o no la cuenta (no espera el envío)', async () => {
    const { user } = await createUser();
    const spy = jest.spyOn(mail, 'send').mockRejectedValue(new Error('SMTP caído'));
    try {
      const a = await api().post('/api/auth/forgot-password').send({ email: `noexiste.${unique()}@unicartagena.edu.co` });
      const b = await api().post('/api/auth/forgot-password').send({ email: user.email });
      expect(a.status).toBe(200);
      expect(b.status).toBe(200);
      expect(a.body).toEqual(b.body);
      // Deja que el envío en segundo plano falle (y se registre) antes de restaurar el mock
      for (let i = 0; i < 50 && !spy.mock.calls.length; i += 1) await new Promise((resolve) => setTimeout(resolve, 20));
      expect(spy).toHaveBeenCalled();
    } finally {
      spy.mockRestore();
    }
  });

  it('restablece con el token del correo y lo invalida', async () => {
    const { user } = await createUser();
    await api().post('/api/auth/forgot-password').send({ email: user.email });
    const token = tokenFrom(await waitForMail(user.email));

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

describe('cambio de clave obligatorio', () => {
  it('mientras no la cambie, la API solo deja ver la sesión y cambiar la clave', async () => {
    const { user, token } = await createUser({ permissions: ['users.read'] });
    await user.update({ mustChangePassword: true });

    expect((await api().get('/api/auth/me').set(auth(token))).status).toBe(200);
    const blocked = await api().get('/api/users').set(auth(token));
    expect(blocked.status).toBe(403);
    expect(blocked.body.code).toBe('PASSWORD_CHANGE_REQUIRED');
    expect((await api().patch('/api/auth/me').set(auth(token)).send({ firstName: 'Otro' })).status).toBe(403);

    const changed = await api().post('/api/auth/me/password').set(auth(token)).send({ currentPassword: PASSWORD, password: 'NuevaClave1' });
    expect(changed.status).toBe(204);
    expect((await api().get('/api/users').set(auth(cookieValue(changed, 'ceis_access')))).status).toBe(200);
  });
});
