const { api, createUser, auth, unique, closeDb } = require('../helpers');

afterAll(closeDb);

let admin;
let reader;
beforeAll(async () => {
  admin = await createUser({ roles: ['superadmin'] });
  reader = await createUser({ permissions: ['settings.read'] });
});

const post = (type, body, token = admin.token) => api().post(`/api/catalogs/${type}`).set(auth(token)).send(body);
const seedbed = (researchLine) => ({
  name: `Semillero ${unique()}`,
  acronym: `CAT${unique()}`,
  researchLine,
  description: 'Semillero de prueba para catálogos',
  fullDescription: '',
  tutorUserIds: [],
  leader: { name: 'Ana Pérez', studentCode: '0222010099', email: 'aperez@unicartagena.edu.co' },
  status: 'activo',
  foundedAt: '2024-01-10',
  capacity: 5,
  meetingSchedule: '',
  meetingPlace: '',
  contactEmail: 'cat@unicartagena.edu.co',
  socialLinks: {},
  tags: [],
});

describe('catálogos editables', () => {
  it('la lista pública trae todos los tipos agrupados', async () => {
    const res = await api().get('/api/catalogs');
    expect(res.status).toBe(200);
    expect(Object.keys(res.body).sort()).toEqual(['curriculum_areas', 'document_categories', 'event_types', 'news_categories', 'research_lines']);
    expect(res.body.curriculum_areas.find((a) => a.key === 'math')).toMatchObject({ name: 'Matemáticas y Ciencias Básicas', color: '#3b82f6' });
  });

  it('solo settings.update crea; nombres repetidos dan 409', async () => {
    expect((await post('research_lines', { name: 'Robótica' }, reader.token)).status).toBe(403);
    const name = `Robótica ${unique()}`;
    const created = await post('research_lines', { name });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ name, uses: 0 });
    expect((await post('research_lines', { name: name.toUpperCase() })).status).toBe(409);
    expect((await post('nope', { name: 'X' })).status).toBe(422);
  });

  it('un semillero solo acepta líneas del catálogo; renombrar mueve sus registros y no se borra en uso', async () => {
    expect((await api().post('/api/seedbeds').set(auth(admin.token)).send(seedbed('Línea que no existe'))).status).toBe(422);

    const line = (await post('research_lines', { name: `Bioinformática ${unique()}` })).body;
    const sb = await api().post('/api/seedbeds').set(auth(admin.token)).send(seedbed(line.name.toLowerCase()));
    expect(sb.status).toBe(201);
    expect(sb.body.researchLine).toBe(line.name);

    const renamed = `Biología computacional ${unique()}`;
    const upd = await api().patch(`/api/catalogs/research_lines/${line.id}`).set(auth(admin.token)).send({ name: renamed });
    expect(upd.body).toMatchObject({ name: renamed, uses: 1 });
    expect((await api().get(`/api/seedbeds/${sb.body.id}`)).body.researchLine).toBe(renamed);

    const del = await api().delete(`/api/catalogs/research_lines/${line.id}`).set(auth(admin.token));
    expect(del.status).toBe(409);
    expect(del.body.code).toBe('CATALOG_IN_USE');

    const free = (await post('research_lines', { name: `Libre ${unique()}` })).body;
    expect((await api().delete(`/api/catalogs/research_lines/${free.id}`).set(auth(admin.token))).status).toBe(204);
  });

  it('las áreas nuevas sirven para asignaturas y muestran su nombre', async () => {
    const area = (await post('curriculum_areas', { name: `Bioingeniería ${unique()}`, color: '#14b8a6' })).body;
    const cur = await api().post('/api/curricula').set(auth(admin.token)).send({ name: 'Pensum catálogos', code: `PC${unique()}`.slice(0, 12), year: 2026, description: '', isCurrent: false });
    expect(cur.status).toBe(201);
    const subject = { code: 'BIO1', name: 'Biología', semester: 1, credits: 3, area: area.name, prerequisites: [], description: '', syllabusSummary: [], isElective: false };
    const res = await api().post(`/api/curricula/${cur.body.id}/subjects`).set(auth(admin.token)).send(subject);
    expect(res.status).toBe(201);
    expect(res.body.subjects[0]).toMatchObject({ area: area.key, areaLabel: area.name });
    const bad = await api().post(`/api/curricula/${cur.body.id}/subjects`).set(auth(admin.token)).send({ ...subject, code: 'BIO2', area: 'inexistente' });
    expect(bad.status).toBe(422);
    expect(bad.body.fields.area).toBeDefined();
  });
});
