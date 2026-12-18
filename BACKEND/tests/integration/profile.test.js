const { api, createUser, auth, unique, closeDb } = require('../helpers');
const { MediaFile } = require('../../src/Models');

afterAll(closeDb);

const PNG = Buffer.from('89504E470D0A1A0A0000000D49484452000000010000000108060000001F15C4890000000D4944415478DA63FCCF00000301010018DD8DB00000000049454E44AE426082', 'hex');
const PERMISSIONS = ['ceis_members.read', 'ceis_members.create', 'ceis_members.update', 'ceis_members.delete'];

const uploadAvatar = (token, buffer = PNG) =>
  api().post('/api/auth/me/avatar').set(auth(token)).attach('file', buffer, { filename: 'yo.png', contentType: 'image/png' });
const idOf = (url) => url.split('/').pop();
const exists = async (url) => Boolean(await MediaFile.findOne({ where: { publicId: idOf(url) } }));

describe('perfil propio: /api/auth/me', () => {
  it('edita solo los campos permitidos', async () => {
    const { token, user } = await createUser({ roles: ['estudiante'] });
    const res = await api().patch('/api/auth/me').set(auth(token)).send({
      firstName: 'Nuevo', phone: '+57 300 123 4567', semester: 4,
      email: 'otro@unicartagena.edu.co', studentCode: '9999999999', isSuperadmin: true, avatarUrl: '/api/files/robada',
    });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ firstName: 'Nuevo', phone: '+57 300 123 4567', semester: 4, email: user.email, isSuperadmin: false });
    expect(res.body.avatarUrl).toBeUndefined();
    expect(res.body.studentCode).toBeUndefined();
    expect(res.body.permissions).toEqual(expect.arrayContaining(['documents.read']));

    const invalid = await api().patch('/api/auth/me').set(auth(token)).send({ firstName: 'A', phone: 'llámame' });
    expect(invalid.status).toBe(422);
    expect(Object.keys(invalid.body.fields).sort()).toEqual(['firstName', 'phone']);
    expect((await api().patch('/api/auth/me').send({ firstName: 'Nuevo' })).status).toBe(401);
  });

  it('cualquier cuenta cambia su foto; la anterior se libera y al quitarla no queda nada', async () => {
    const { token } = await createUser({ roles: ['estudiante'] });
    const first = await uploadAvatar(token);
    expect(first.status).toBe(200);
    expect(first.body.avatarUrl).toMatch(/^\/api\/files\//);
    expect((await api().get(first.body.avatarUrl)).status).toBe(200);

    const second = await uploadAvatar(token);
    expect(second.body.avatarUrl).not.toBe(first.body.avatarUrl);
    expect(await exists(first.body.avatarUrl)).toBe(false);

    const removed = await api().delete('/api/auth/me/avatar').set(auth(token));
    expect(removed.status).toBe(200);
    expect(removed.body.avatarUrl).toBeUndefined();
    expect(await exists(second.body.avatarUrl)).toBe(false);

    expect((await uploadAvatar(token, Buffer.from('%PDF-1.4'))).status).toBe(400);
    expect((await api().post('/api/auth/me/avatar').attach('file', PNG, 'x.png')).status).toBe(401);
  });

  it('al eliminar la cuenta se borra su foto pública', async () => {
    const admin = await createUser({ permissions: ['users.delete'] });
    const { token, user } = await createUser({ roles: ['estudiante'] });
    const { avatarUrl } = (await uploadAvatar(token)).body;
    expect((await api().delete(`/api/users/${user.id}`).set(auth(admin.token))).status).toBe(204);
    expect((await api().get(avatarUrl)).status).toBe(404);
  });

  it('informa el cargo vigente en el CEIS emparejando el correo', async () => {
    const manager = await createUser({ permissions: PERMISSIONS });
    const t = auth(manager.token);
    const name = `Vigente ${unique()}`;
    await api().post('/api/ceis/board-periods').set(t).send({ name, startDate: '2026-01-01', isCurrent: true });

    const board = await createUser({ roles: ['estudiante'] });
    const member = await api().post('/api/ceis/board-members').set(t)
      .send({ name: 'Ana Pérez', role: 'Tesorera', semester: 5, email: board.user.email.toUpperCase(), studentCode: '0222015555' });
    const rep = await createUser({ roles: ['estudiante'] });
    await api().post('/api/ceis/semester-representatives').set(t).send({ semester: 3, shift: 'night', name: 'Luis Díaz', email: rep.user.email, studentCode: '0222016666' });
    const student = await createUser({ roles: ['estudiante'] });

    const me = async (token) => (await api().get('/api/auth/me').set(auth(token))).body.ceisMembership;
    expect(await me(board.token)).toMatchObject({ kind: 'board', title: 'Tesorera', period: { name } });
    expect(await me(rep.token)).toMatchObject({ kind: 'representative', title: 'Representante de 3° semestre, jornada nocturna' });
    expect(await me(student.token)).toBeNull();

    // Inactivo = deja de ser miembro
    await api().patch(`/api/ceis/board-members/${member.body.id}`).set(t).send({ isActive: false });
    expect(await me(board.token)).toBeNull();
  });
});

describe('máximo 4 representantes por semestre', () => {
  it('cuenta las dos jornadas, también con altas simultáneas y al mover de semestre', async () => {
    const manager = await createUser({ permissions: PERMISSIONS });
    const t = auth(manager.token);
    const period = await api().post('/api/ceis/board-periods').set(t).send({ name: `Cupos ${unique()}`, startDate: '2026-01-01' });
    const add = (semester, shift) =>
      api().post('/api/ceis/semester-representatives').set(t).send({ periodId: period.body.id, semester, shift, name: `Rep ${unique()}`, email: `rep.${unique()}@unicartagena.edu.co`, studentCode: '0222017777' });

    const results = await Promise.all(['day', 'night', 'day', 'night', 'day', 'night'].map((shift) => add(2, shift)));
    expect(results.filter((r) => r.status === 201)).toHaveLength(4);
    const full = results.find((r) => r.status !== 201);
    expect(full.status).toBe(409);
    expect(full.body).toMatchObject({ code: 'SEMESTER_FULL', fields: { semester: expect.stringContaining('4 representantes') } });

    const other = await add(3, 'day');
    expect(other.status).toBe(201);
    const url = `/api/ceis/semester-representatives/${other.body.id}`;
    expect((await api().patch(url).set(t).send({ semester: 2 })).status).toBe(409);

    // Editar sin cambiar de semestre no consume cupo
    const existing = results.find((r) => r.status === 201).body;
    const renamed = await api().patch(`/api/ceis/semester-representatives/${existing.id}`).set(t).send({ name: 'Otro Nombre', semester: 2 });
    expect(renamed.status).toBe(200);

    await api().delete(`/api/ceis/semester-representatives/${existing.id}`).set(t);
    expect((await api().patch(url).set(t).send({ semester: 2 })).status).toBe(200);
  });
});
