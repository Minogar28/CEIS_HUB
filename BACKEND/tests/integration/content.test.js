const { api, createUser, auth, unique, closeDb } = require('../helpers');
const { readTimeOf } = require('../../src/Services/News');
const { toDateOnly, addDays } = require('../../src/Shared/calendarDate');

afterAll(closeDb);

let editor;
beforeAll(async () => {
  editor = await createUser({ roles: ['admin-ceis'] });
});

const newsPayload = (overrides = {}) => ({
  title: `Convocatoria de semilleros ${unique()}`,
  category: 'Investigación',
  author: { name: 'Grupo GITIC', role: 'Investigación' },
  excerpt: 'Se abre la convocatoria anual para semilleros de investigación.',
  content: 'Contenido completo de la convocatoria con todos los detalles necesarios.',
  tags: ['Semilleros', 'IA'],
  links: [{ label: 'Formulario', url: 'https://unicartagena.edu.co' }],
  ...overrides,
});

const eventPayload = (overrides = {}) => ({
  title: `Hackathon CEIS ${unique()}`,
  type: 'Hackathon',
  status: 'open',
  startDate: '2027-08-28',
  endDate: '2027-08-29',
  time: '09:00 AM',
  location: 'Laboratorio 3',
  description: '48 horas de desarrollo en equipos multidisciplinarios.',
  capacity: 2,
  speaker: { name: 'Dra. Pérez', role: 'Mentora' },
  ...overrides,
});

const registration = (overrides = {}) => ({
  name: 'Ana Rodríguez',
  email: 'arodriguez@unicartagena.edu.co',
  studentCode: `0222${Math.floor(100000 + Math.random() * 899999)}`,
  semester: 3,
  shift: 'night',
  ...overrides,
});

describe('noticias', () => {
  it('CRUD con slug único, tiempo de lectura y lectura pública', async () => {
    const created = await api().post('/api/news').set(auth(editor.token)).send(newsPayload({ isFeatured: true }));
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ category: 'Investigación', isFeatured: true, readTime: '1 min' });
    expect(created.body.author).toEqual({ name: 'Grupo GITIC', role: 'Investigación' });
    expect(created.body.publishedAt).toEqual(expect.any(String));

    const same = await api().post('/api/news').set(auth(editor.token)).send(newsPayload({ title: created.body.title }));
    expect(same.body.slug).toBe(`${created.body.slug}-2`);

    expect((await api().get(`/api/news/${created.body.slug}`)).body.id).toBe(created.body.id);

    const list = await api().get('/api/news?category=Investigación&featured=true&limit=50');
    expect(list.body.data.map((n) => n.id)).toContain(created.body.id);

    const byTag = await api().get(`/api/news?search=semilleros&limit=50`);
    expect(byTag.body.total).toBeGreaterThan(0);

    const updated = await api().patch(`/api/news/${created.body.id}`).set(auth(editor.token)).send({ isFeatured: false });
    expect(updated.body.isFeatured).toBe(false);

    expect((await api().delete(`/api/news/${created.body.id}`).set(auth(editor.token))).status).toBe(204);
    expect((await api().get(`/api/news/${created.body.id}`)).status).toBe(404);
  });

  it('403 sin news.create y 422 con datos inválidos', async () => {
    const student = await createUser({ roles: ['estudiante'] });
    expect((await api().post('/api/news').set(auth(student.token)).send(newsPayload())).status).toBe(403);
    const bad = await api().post('/api/news').set(auth(editor.token)).send({ title: 'x' });
    expect(bad.status).toBe(422);
    expect(bad.body.fields.title).toBeDefined();
  });

  it('calcula el tiempo de lectura', () => {
    expect(readTimeOf('palabra '.repeat(450))).toBe('3 min');
  });
});

describe('eventos e inscripciones', () => {
  it('CRUD, conteo de inscritos y pestañas', async () => {
    const created = await api().post('/api/events').set(auth(editor.token)).send(eventPayload());
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ startDate: '2027-08-28', endDate: '2027-08-29', registeredCount: 0, capacity: 2, hasEnded: false });

    await api().post(`/api/events/${created.body.id}/registrations`).send(registration());
    const detail = await api().get(`/api/events/${created.body.slug}`);
    expect(detail.body.registeredCount).toBe(1);

    const upcoming = await api().get('/api/events?tab=upcoming&type=Todos&limit=100');
    expect(upcoming.body.data.map((e) => e.id)).toContain(created.body.id);
    await api().patch(`/api/events/${created.body.id}`).set(auth(editor.token)).send({ status: 'finished' });
    const past = await api().get('/api/events?tab=past&limit=100');
    expect(past.body.data.map((e) => e.id)).toContain(created.body.id);

    const regs = await api().get(`/api/events/${created.body.id}/registrations`).set(auth(editor.token));
    expect(regs.body.total).toBe(1);

    expect((await api().delete(`/api/events/${created.body.id}`).set(auth(editor.token))).status).toBe(204);
  });

  it('422 si la fecha de fin es anterior al inicio', async () => {
    const res = await api().post('/api/events').set(auth(editor.token)).send(eventPayload({ endDate: '2027-08-01' }));
    expect(res.status).toBe(422);
    expect(res.body.fields.endDate).toBeDefined();
  });

  it('REGISTRATION_DUPLICATED, EVENT_FULL y EVENT_CLOSED', async () => {
    const event = (await api().post('/api/events').set(auth(editor.token)).send(eventPayload({ capacity: 2 }))).body;
    const first = registration();
    expect((await api().post(`/api/events/${event.id}/registrations`).send(first)).status).toBe(201);
    expect((await api().post(`/api/events/${event.id}/registrations`).send(first)).body.code).toBe('REGISTRATION_DUPLICATED');
    expect((await api().post(`/api/events/${event.id}/registrations`).send(registration())).status).toBe(201);
    expect((await api().post(`/api/events/${event.id}/registrations`).send(registration())).body.code).toBe('EVENT_FULL');

    const closed = (await api().post('/api/events').set(auth(editor.token)).send(eventPayload({ status: 'closed' }))).body;
    expect((await api().post(`/api/events/${closed.id}/registrations`).send(registration())).body.code).toBe('EVENT_CLOSED');
  });

  it('la inscripción exige la jornada y el listado la devuelve y filtra por ella', async () => {
    const event = (await api().post('/api/events').set(auth(editor.token)).send(eventPayload({ capacity: 10 }))).body;
    const missing = await api().post(`/api/events/${event.id}/registrations`).send(registration({ shift: undefined }));
    expect(missing.status).toBe(422);
    expect(missing.body.fields.shift).toBeDefined();
    expect((await api().post(`/api/events/${event.id}/registrations`).send(registration({ shift: 'tarde' }))).status).toBe(422);

    const night = await api().post(`/api/events/${event.id}/registrations`).send(registration({ shift: 'night' }));
    expect(night.status).toBe(201);
    expect(night.body.shift).toBe('night');
    await api().post(`/api/events/${event.id}/registrations`).send(registration({ shift: 'day' }));

    const all = await api().get(`/api/events/${event.id}/registrations`).set(auth(editor.token));
    expect(all.body.data.map((r) => r.shift).sort()).toEqual(['day', 'night']);
    const onlyDay = await api().get(`/api/events/${event.id}/registrations?shift=day`).set(auth(editor.token));
    expect(onlyDay.body.total).toBe(1);
    expect(onlyDay.body.data[0].shift).toBe('day');
  });

  it('un evento «open» cuya fecha de fin ya pasó va a «pasados» y no admite inscripciones', async () => {
    const today = toDateOnly();
    const mark = unique();
    const create = async (startDate, endDate) =>
      (await api().post('/api/events').set(auth(editor.token)).send(eventPayload({ title: `Vencido ${mark} ${startDate}`, startDate, endDate }))).body;
    const ended = await create(addDays(today, -10), addDays(today, -9));
    const oneDay = await create(addDays(today, -1), null);
    const lastDay = await create(addDays(today, -2), today);
    expect(ended).toMatchObject({ status: 'open', hasEnded: true });
    expect(oneDay.hasEnded).toBe(true);
    expect(lastDay.hasEnded).toBe(false);

    const upcoming = (await api().get(`/api/events?tab=upcoming&search=${mark}`)).body.data.map((e) => e.id);
    const past = (await api().get(`/api/events?tab=past&search=${mark}`)).body.data.map((e) => e.id);
    expect(upcoming).not.toContain(ended.id);
    expect(upcoming).not.toContain(oneDay.id);
    expect(upcoming).toContain(lastDay.id);
    expect(past).toEqual(expect.arrayContaining([ended.id, oneDay.id]));
    expect(past).not.toContain(lastDay.id);

    const late = await api().post(`/api/events/${ended.id}/registrations`).send(registration());
    expect(late.status).toBe(409);
    expect(late.body.code).toBe('EVENT_ENDED');
    expect((await api().post(`/api/events/${lastDay.id}/registrations`).send(registration())).status).toBe(201);
  });

  it('inscripciones concurrentes no sobrepasan el cupo', async () => {
    const event = (await api().post('/api/events').set(auth(editor.token)).send(eventPayload({ capacity: 3 }))).body;
    const results = await Promise.all(
      Array.from({ length: 8 }, () => api().post(`/api/events/${event.id}/registrations`).send(registration()))
    );
    expect(results.filter((r) => r.status === 201)).toHaveLength(3);
    expect((await api().get(`/api/events/${event.id}`)).body.registeredCount).toBe(3);
  });
});

describe('contacto', () => {
  it('envío público y bandeja con cambio de estado', async () => {
    const subject = `Consulta ${unique()}`;
    const sent = await api().post('/api/contact').send({ name: 'Ana Pérez', email: 'ana@unicartagena.edu.co', subject, message: 'Quisiera más información sobre los semilleros.' });
    expect(sent.status).toBe(201);
    expect(sent.body.message).toMatch(/Consejo/);

    const inbox = await api().get(`/api/contact/messages?status=nuevo&search=${encodeURIComponent(subject)}`).set(auth(editor.token));
    expect(inbox.body.total).toBe(1);
    const msg = inbox.body.data[0];

    const read = await api().patch(`/api/contact/messages/${msg.id}`).set(auth(editor.token)).send({ status: 'leido' });
    expect(read.body.status).toBe('leido');
  });

  it('honeypot y validación', async () => {
    expect((await api().post('/api/contact').send({ name: 'Bot', email: 'b@x.co', subject: 'Hola', message: 'Mensaje de bot', website: 'x' })).status).toBe(400);
    expect((await api().post('/api/contact').send({ name: 'A', email: 'malo', subject: '', message: '' })).status).toBe(422);
  });

  it('403 en la bandeja sin contact.read', async () => {
    const student = await createUser({ roles: ['estudiante'] });
    expect((await api().get('/api/contact/messages').set(auth(student.token))).status).toBe(403);
  });
});

describe('GET /api/dashboard/stats', () => {
  it('devuelve solo los contadores permitidos', async () => {
    const student = await createUser({ roles: ['estudiante'] });
    const s = await api().get('/api/dashboard/stats').set(auth(student.token));
    expect(Object.keys(s.body).sort()).toEqual(['documents', 'seedbeds']);

    const admin = await createUser({ roles: ['superadmin'] });
    const a = await api().get('/api/dashboard/stats').set(auth(admin.token));
    expect(Object.keys(a.body).sort()).toEqual(
      ['applications', 'boardMembers', 'boardPeriods', 'representatives', 'curricula', 'contactMessages', 'documents', 'events', 'news', 'roles', 'seedbeds', 'users'].sort()
    );
    expect(typeof a.body.users).toBe('number');
  });

  it('401 sin sesión', async () => {
    expect((await api().get('/api/dashboard/stats')).status).toBe(401);
  });
});
