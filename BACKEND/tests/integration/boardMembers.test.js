const { api, createUser, auth, closeDb } = require('../helpers');

afterAll(closeDb);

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
