const { api, createUser, auth, unique, closeDb } = require('../helpers');

afterAll(closeDb);

let curriculumEditor;
let guideEditor;
let admin;
let superadmin;
let curriculum;
let subjectId;

beforeAll(async () => {
  curriculumEditor = await createUser({ permissions: ['curricula.create', 'curricula.update'] });
  guideEditor = await createUser({ permissions: ['study_guides.update'] });
  admin = await createUser({ roles: ['admin-ceis'] });
  superadmin = await createUser({ roles: ['superadmin'] });

  const res = await api().post('/api/curricula').set(auth(curriculumEditor.token)).send({ name: `Pensum ${unique()}`, code: `G-${unique()}`, year: 2024 });
  curriculum = res.body;
  const subject = await api().post(`/api/curricula/${curriculum.id}/subjects`).set(auth(curriculumEditor.token))
    .send({ code: `MAT${unique().slice(0, 4)}`, name: 'Cálculo diferencial', semester: 1, credits: 4, area: 'math' });
  expect(subject.status).toBe(201);
  // Responde con el pensum completo: el id de la asignatura va dentro de `subjects`
  subjectId = subject.body.subjects[0].id;
});

describe('guía de estudio como módulo propio', () => {
  test('editar el pensum ya no basta para tocar la guía', async () => {
    const res = await api().post(`/api/study-guides/subjects/${subjectId}/resources`).set(auth(curriculumEditor.token))
      .send({ type: 'video', title: 'Límites en 10 minutos' });
    expect(res.status).toBe(403);
  });

  test('Administrador CEIS y Superadministrador la editan por defecto', async () => {
    for (const user of [admin, superadmin]) {
      const res = await api().post(`/api/study-guides/${curriculum.id}/semester-tips`).set(auth(user.token))
        .send({ semester: 1, title: `Organiza tu semana ${unique()}` });
      expect(res.status).toBe(201);
    }
  });

  test('con study_guides.update se crean, editan y borran recursos y tips, y la lectura es pública', async () => {
    const created = await api().post(`/api/study-guides/subjects/${subjectId}/resources`).set(auth(guideEditor.token))
      .send({ type: 'lectura', title: 'Apuntes de límites', url: 'https://example.com/limites' });
    expect(created.status).toBe(201);

    const patched = await api().patch(`/api/study-guides/resources/${created.body.id}`).set(auth(guideEditor.token)).send({ title: 'Apuntes de límites y continuidad' });
    expect(patched.status).toBe(200);
    expect(patched.body.title).toBe('Apuntes de límites y continuidad');

    const tip = await api().post(`/api/study-guides/${curriculum.id}/semester-tips`).set(auth(guideEditor.token)).send({ semester: 1, title: 'Repasa álgebra' });
    expect(tip.status).toBe(201);

    const guide = await api().get(`/api/study-guides/${curriculum.code}`).query({ semester: 1 });
    expect(guide.status).toBe(200);
    expect(guide.body.tips.map((t) => t.title)).toContain('Repasa álgebra');
    expect(guide.body.subjects[0].resources.map((r) => r.title)).toContain('Apuntes de límites y continuidad');

    expect((await api().delete(`/api/study-guides/resources/${created.body.id}`).set(auth(guideEditor.token))).status).toBe(204);
    expect((await api().delete(`/api/study-guides/semester-tips/${tip.body.id}`).set(auth(guideEditor.token))).status).toBe(204);
  });

  test('las rutas viejas bajo /curricula ya no existen', async () => {
    const res = await api().get(`/api/curricula/${curriculum.code}/guide`);
    expect(res.status).toBe(404);
  });

  test('el encabezado de la página se configura como cualquier módulo del sitio', async () => {
    const res = await api().get('/api/site/modules');
    expect(res.status).toBe(200);
    expect(res.body.studyguide.find((s) => s.key === 'header').title).toBe('Guía de estudio');
  });
});

describe('encabezado de la guía', () => {
  const header = (title) => ({ sections: [{ key: 'header', visible: true, eyebrow: '', title, highlight: '', subtitle: 'Material de apoyo', items: [] }] });

  test('quien edita la guía cambia su encabezado, pero no el de otras páginas', async () => {
    const ok = await api().put('/api/site/modules/studyguide').set(auth(guideEditor.token)).send(header('Guía de estudio del CEIS'));
    expect(ok.status).toBe(200);
    const denied = await api().put('/api/site/modules/curriculum').set(auth(guideEditor.token)).send(header('Pensum'));
    expect(denied.status).toBe(403);
    // Se deja como estaba
    await api().delete('/api/site/modules/studyguide').set(auth(guideEditor.token));
  });
});
