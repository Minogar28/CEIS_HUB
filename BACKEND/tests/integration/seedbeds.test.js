const { api, createUser, auth, unique, closeDb } = require('../helpers');

afterAll(closeDb);

const seedbedPayload = (overrides = {}) => ({
  name: `Semillero de Calidad ${unique()}`,
  acronym: `SID${unique()}`,
  researchLine: 'Ingeniería de Software',
  description: 'Semillero dedicado a la calidad del software',
  fullDescription: 'Texto extendido',
  tutorUserIds: [],
  leader: { name: 'Manuel Amell', studentCode: '0222010045', email: 'mamellg@unicartagena.edu.co' },
  status: 'activo',
  foundedAt: '2023-03-15',
  capacity: 2,
  meetingSchedule: 'Miércoles 4 p.m.',
  meetingPlace: 'Sala 2',
  contactEmail: 'sidca@unicartagena.edu.co',
  socialLinks: { github: 'https://github.com/sidca', instagram: '' },
  tags: ['software', 'calidad'],
  ...overrides,
});

const application = (overrides = {}) => ({
  applicantName: 'Ana Rodríguez',
  applicantEmail: 'arodriguez@unicartagena.edu.co',
  studentCode: `0222${Math.floor(100000 + Math.random() * 899999)}`,
  semester: 2,
  shift: 'day',
  motivation: 'Quiero aprender sobre pruebas automatizadas y calidad de software en proyectos reales.',
  ...overrides,
});

let admin;
beforeAll(async () => {
  admin = await createUser({ roles: ['admin-ceis'] });
});

const createSeedbed = async (overrides) => {
  const res = await api().post('/api/seedbeds').set(auth(admin.token)).send(seedbedPayload(overrides));
  expect(res.status).toBe(201);
  return res.body;
};

describe('semilleros: CRUD y lectura pública', () => {
  it('crea con tutores, lee por id y por slug sin sesión', async () => {
    const tutor = await createUser({ roles: ['tutor'] });
    const created = await createSeedbed({ tutorUserIds: [String(tutor.user.id)], tutorDepartments: { [tutor.user.id]: 'Sistemas' } });

    expect(created.slug).toBe(created.acronym.toLowerCase());
    expect(created.tutors).toEqual([
      expect.objectContaining({ userId: String(tutor.user.id), email: tutor.user.email, department: 'Sistemas' }),
    ]);
    expect(created.leader.studentCode).toBe('0222010045');
    expect(created.socialLinks).toEqual({ github: 'https://github.com/sidca' });
    expect(created.foundedAt).toBe('2023-03-15T00:00:00.000Z');

    expect((await api().get(`/api/seedbeds/${created.id}`)).body.id).toBe(created.id);
    expect((await api().get(`/api/seedbeds/${created.slug}`)).body.id).toBe(created.id);

    const list = await api().get(`/api/seedbeds?search=${encodeURIComponent(created.acronym)}&researchLine=all`);
    expect(list.body.data.map((s) => s.id)).toContain(created.id);

    const me = await api().get('/api/auth/me').set(auth(tutor.token));
    expect(me.body.tutoredSeedbedId).toBe(created.id);
  });

  it('la ficha pública no publica códigos ni correos de estudiantes; quien administra sí los ve', async () => {
    const tutor = await createUser({ roles: ['tutor'] });
    const s = await createSeedbed({ tutorUserIds: [String(tutor.user.id)], capacity: null });
    await api().post(`/api/seedbeds/${s.id}/members`).set(auth(admin.token))
      .send({ name: 'Luis Pérez', studentCode: '0222018888', semester: 4, shift: 'night', email: 'lperez@unicartagena.edu.co' });

    const student = await createUser({ roles: ['estudiante'] });
    const otherTutor = await createUser({ roles: ['tutor'] });
    for (const headers of [{}, auth(student.token), auth(otherTutor.token)]) {
      const detail = await api().get(`/api/seedbeds/${s.slug}`).set(headers);
      expect(detail.body.leader).toEqual({ name: 'Manuel Amell' });
      expect(detail.body.members).toHaveLength(1);
      expect(detail.body.members[0]).not.toHaveProperty('studentCode');
      expect(detail.body.members[0]).not.toHaveProperty('email');
      const listed = await api().get(`/api/seedbeds?search=${encodeURIComponent(s.acronym)}`).set(headers);
      const row = listed.body.data.find((x) => x.id === s.id);
      expect(JSON.stringify(row)).not.toMatch(/0222010045|0222018888|mamellg|lperez/);
    }

    for (const token of [admin.token, tutor.token]) {
      const detail = await api().get(`/api/seedbeds/${s.id}`).set(auth(token));
      expect(detail.body.leader).toMatchObject({ studentCode: '0222010045', email: 'mamellg@unicartagena.edu.co' });
      expect(detail.body.members[0]).toMatchObject({ studentCode: '0222018888', email: 'lperez@unicartagena.edu.co', shift: 'night' });
    }
  });

  it('409 SEEDBED_EXISTS con fields.acronym', async () => {
    const s = await createSeedbed();
    const res = await api().post('/api/seedbeds').set(auth(admin.token)).send(seedbedPayload({ acronym: s.acronym }));
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('SEEDBED_EXISTS');
    expect(res.body.fields.acronym).toBeDefined();
  });

  it('400 TUTOR_NOT_FOUND y 409 TUTOR_ALREADY_ASSIGNED', async () => {
    const missing = await api().post('/api/seedbeds').set(auth(admin.token)).send(seedbedPayload({ tutorUserIds: ['999999'] }));
    expect(missing.body.code).toBe('TUTOR_NOT_FOUND');

    const tutor = await createUser({ roles: ['tutor'] });
    await createSeedbed({ tutorUserIds: [String(tutor.user.id)] });
    const again = await api().post('/api/seedbeds').set(auth(admin.token)).send(seedbedPayload({ tutorUserIds: [String(tutor.user.id)] }));
    expect(again.status).toBe(409);
    expect(again.body.code).toBe('TUTOR_ALREADY_ASSIGNED');
  });

  it('elimina en cascada', async () => {
    const s = await createSeedbed();
    await api().post(`/api/seedbeds/${s.id}/applications`).send(application());
    expect((await api().delete(`/api/seedbeds/${s.id}`).set(auth(admin.token))).status).toBe(204);
    expect((await api().get(`/api/seedbeds/${s.id}`)).status).toBe(404);
  });
});

describe('semilleros: propiedad del tutor (seedbeds.manage_own)', () => {
  it('el tutor edita el suyo pero no uno ajeno ni sus tutores', async () => {
    const tutor = await createUser({ roles: ['tutor'] });
    const own = await createSeedbed({ tutorUserIds: [String(tutor.user.id)] });
    const other = await createSeedbed();

    const ok = await api().patch(`/api/seedbeds/${own.id}`).set(auth(tutor.token)).send({ meetingPlace: 'Sala 5' });
    expect(ok.status).toBe(200);
    expect(ok.body.meetingPlace).toBe('Sala 5');

    const foreign = await api().patch(`/api/seedbeds/${other.id}`).set(auth(tutor.token)).send({ meetingPlace: 'X' });
    expect(foreign.status).toBe(403);

    const tutors = await api().patch(`/api/seedbeds/${own.id}`).set(auth(tutor.token)).send({ tutorUserIds: [] });
    expect(tutors.status).toBe(403);
    expect(tutors.body.code).toBe('TUTORS_PROTECTED');
  });

  it('integrantes y proyectos: el tutor gestiona solo los suyos', async () => {
    const tutor = await createUser({ roles: ['tutor'] });
    const own = await createSeedbed({ tutorUserIds: [String(tutor.user.id)], capacity: null });
    const other = await createSeedbed();
    const member = { name: 'Luis Pérez', studentCode: '0222019999', semester: 4, email: 'lperez@unicartagena.edu.co', role: 'Auxiliar' };

    const added = await api().post(`/api/seedbeds/${own.id}/members`).set(auth(tutor.token)).send(member);
    expect(added.status).toBe(201);
    expect(added.body.members).toHaveLength(1);
    const dup = await api().post(`/api/seedbeds/${own.id}/members`).set(auth(tutor.token)).send(member);
    expect(dup.body.code).toBe('ALREADY_MEMBER');
    expect((await api().post(`/api/seedbeds/${other.id}/members`).set(auth(tutor.token)).send(member)).status).toBe(403);

    const removed = await api().delete(`/api/seedbeds/${own.id}/members/${added.body.members[0].id}`).set(auth(tutor.token));
    expect(removed.body.members).toHaveLength(0);

    const project = await api().post(`/api/seedbeds/${own.id}/projects`).set(auth(tutor.token)).send({ title: 'Pruebas E2E', description: '', year: 2026, status: 'en_curso' });
    expect(project.status).toBe(201);
    const projectId = project.body.projects[0].id;
    const edited = await api().patch(`/api/seedbeds/${own.id}/projects/${projectId}`).set(auth(tutor.token)).send({ status: 'finalizado' });
    expect(edited.body.projects[0].status).toBe('finalizado');
    const deleted = await api().delete(`/api/seedbeds/${own.id}/projects/${projectId}`).set(auth(tutor.token));
    expect(deleted.body.projects).toHaveLength(0);
  });

  it('un estudiante no puede administrar semilleros', async () => {
    const student = await createUser({ roles: ['estudiante'] });
    const s = await createSeedbed();
    expect((await api().patch(`/api/seedbeds/${s.id}`).set(auth(student.token)).send({ meetingPlace: 'X' })).status).toBe(403);
    expect((await api().post('/api/seedbeds').set(auth(student.token)).send(seedbedPayload())).status).toBe(403);
  });
});

describe('postulaciones', () => {
  it('flujo completo: postular, duplicado, aprobar (entra como integrante), ya revisada', async () => {
    const s = await createSeedbed({ capacity: 5 });
    const payload = application();

    const created = await api().post(`/api/seedbeds/${s.id}/applications`).send(payload);
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ status: 'pendiente', seedbedId: s.id, seedbedName: s.name });

    const dup = await api().post(`/api/seedbeds/${s.id}/applications`).send(payload);
    expect(dup.body.code).toBe('APPLICATION_DUPLICATED');

    const approved = await api().patch(`/api/seedbeds/applications/${created.body.id}`).set(auth(admin.token)).send({ status: 'aprobada', reviewNote: 'Bienvenida' });
    expect(approved.status).toBe(200);
    expect(approved.body).toMatchObject({ status: 'aprobada', reviewNote: 'Bienvenida' });

    const detail = await api().get(`/api/seedbeds/${s.id}`).set(auth(admin.token));
    expect(detail.body.members.find((m) => m.studentCode === payload.studentCode)).toMatchObject({ shift: 'day' });

    const again = await api().patch(`/api/seedbeds/applications/${created.body.id}`).set(auth(admin.token)).send({ status: 'rechazada' });
    expect(again.body.code).toBe('APPLICATION_REVIEWED');
  });

  it('aprobar y rechazar a la vez: una gana y la otra recibe 409', async () => {
    for (let i = 0; i < 3; i += 1) {
      const s = await createSeedbed({ capacity: 5 });
      const created = (await api().post(`/api/seedbeds/${s.id}/applications`).send(application())).body;
      const [approve, reject] = await Promise.all([
        api().patch(`/api/seedbeds/applications/${created.id}`).set(auth(admin.token)).send({ status: 'aprobada' }),
        api().patch(`/api/seedbeds/applications/${created.id}`).set(auth(admin.token)).send({ status: 'rechazada' }),
      ]);
      expect([approve.status, reject.status].sort()).toEqual([200, 409]);
      const loser = approve.status === 409 ? approve : reject;
      expect(loser.body.code).toBe('APPLICATION_REVIEWED');

      const winner = approve.status === 200 ? 'aprobada' : 'rechazada';
      const listed = await api().get(`/api/seedbeds/applications?seedbedId=${s.id}`).set(auth(admin.token));
      expect(listed.body.data[0].status).toBe(winner);
      const detail = await api().get(`/api/seedbeds/${s.id}`).set(auth(admin.token));
      expect(detail.body.members).toHaveLength(winner === 'aprobada' ? 1 : 0);
    }
  });

  it('422 sin jornada; el listado la devuelve y filtra por ella', async () => {
    const s = await createSeedbed({ capacity: null });
    const missing = await api().post(`/api/seedbeds/${s.id}/applications`).send(application({ shift: undefined }));
    expect(missing.status).toBe(422);
    expect(missing.body.fields.shift).toBeDefined();

    const night = await api().post(`/api/seedbeds/${s.id}/applications`).send(application({ shift: 'night' }));
    expect(night.body.shift).toBe('night');
    await api().post(`/api/seedbeds/${s.id}/applications`).send(application({ shift: 'day' }));
    const filtered = await api().get(`/api/seedbeds/applications?seedbedId=${s.id}&shift=night`).set(auth(admin.token));
    expect(filtered.body.total).toBe(1);
    expect(filtered.body.data[0]).toMatchObject({ id: night.body.id, shift: 'night' });
  });

  it('SEEDBED_NOT_OPEN y SEEDBED_FULL', async () => {
    const closed = await createSeedbed({ status: 'inactivo' });
    expect((await api().post(`/api/seedbeds/${closed.id}/applications`).send(application())).body.code).toBe('SEEDBED_NOT_OPEN');

    const full = await createSeedbed({ capacity: 1 });
    await api().post(`/api/seedbeds/${full.id}/members`).set(auth(admin.token))
      .send({ name: 'Uno', studentCode: '0222011111', semester: 3, email: 'uno@unicartagena.edu.co' });
    expect((await api().post(`/api/seedbeds/${full.id}/applications`).send(application())).body.code).toBe('SEEDBED_FULL');
  });

  it('422 si la motivación es corta y 400 con honeypot', async () => {
    const s = await createSeedbed();
    const short = await api().post(`/api/seedbeds/${s.id}/applications`).send(application({ motivation: 'corta' }));
    expect(short.status).toBe(422);
    expect(short.body.fields.motivation).toBeDefined();
    expect((await api().post(`/api/seedbeds/${s.id}/applications`).send(application({ website: 'bot' }))).status).toBe(400);
  });

  it('el tutor solo ve y revisa postulaciones de su semillero (filtro en SQL)', async () => {
    const tutor = await createUser({ roles: ['tutor'] });
    const own = await createSeedbed({ tutorUserIds: [String(tutor.user.id)] });
    const other = await createSeedbed();
    const mine = await api().post(`/api/seedbeds/${own.id}/applications`).send(application());
    const foreign = await api().post(`/api/seedbeds/${other.id}/applications`).send(application());

    const list = await api().get('/api/seedbeds/applications?limit=100').set(auth(tutor.token));
    expect(list.status).toBe(200);
    expect(list.body.data.every((a) => a.seedbedId === own.id)).toBe(true);
    expect(list.body.data.map((a) => a.id)).toContain(mine.body.id);

    const sneaky = await api().get(`/api/seedbeds/applications?seedbedId=${other.id}`).set(auth(tutor.token));
    expect(sneaky.body.total).toBe(0);

    expect((await api().patch(`/api/seedbeds/applications/${foreign.body.id}`).set(auth(tutor.token)).send({ status: 'rechazada' })).status).toBe(403);
    expect((await api().patch(`/api/seedbeds/applications/${mine.body.id}`).set(auth(tutor.token)).send({ status: 'rechazada' })).status).toBe(200);
  });

  it('admin ve todas las postulaciones con filtros', async () => {
    const s = await createSeedbed();
    await api().post(`/api/seedbeds/${s.id}/applications`).send(application());
    const res = await api().get(`/api/seedbeds/applications?seedbedId=${s.id}&status=pendiente`).set(auth(admin.token));
    expect(res.body.total).toBe(1);
  });
});
