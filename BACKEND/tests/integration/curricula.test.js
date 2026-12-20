const ExcelJS = require('exceljs');
const { api, createUser, auth, unique, closeDb } = require('../helpers');

afterAll(closeDb);

let editor;
let superadmin;
let student;
beforeAll(async () => {
  editor = await createUser({ permissions: ['curricula.create', 'curricula.update', 'curricula.delete'] });
  superadmin = await createUser({ roles: ['superadmin'] });
  student = await createUser({ roles: ['estudiante'] });
});

const newCurriculum = async (extra = {}) => {
  const res = await api().post('/api/curricula').set(auth(editor.token)).send({
    name: `Pensum ${unique()}`, code: `P-${unique()}`, year: 2024, ...extra,
  });
  expect(res.status).toBe(201);
  return res.body;
};

const subject = (code, semester, extra = {}) => ({
  code, name: `Asignatura ${code}`, semester, credits: 3, area: 'math', ...extra,
});

/** Libro de Excel en memoria con los encabezados de la plantilla. */
const workbook = async (rows, headers = ['Código', 'Nombre', 'Semestre', 'Créditos', 'Área', 'Prerrequisitos', 'Electiva', 'Descripción', 'Temas']) => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Asignaturas');
  ws.addRow(headers);
  rows.forEach((r) => ws.addRow(r));
  return Buffer.from(await wb.xlsx.writeBuffer());
};

const importFile = (id, buffer, mode = 'merge', token = editor.token) =>
  api().post(`/api/curricula/${id}/import`).set(auth(token)).field('mode', mode)
    .attach('file', buffer, { filename: 'pensum.xlsx', contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

describe('pensum: varias versiones', () => {
  it('permite varios pensums vigentes con distintos años y los lista públicamente', async () => {
    const a = await newCurriculum({ year: 2019, isCurrent: true });
    const b = await newCurriculum({ year: 2024, isCurrent: true });
    const old = await newCurriculum({ year: 2010, isCurrent: false });

    const res = await api().get('/api/curricula');
    expect(res.status).toBe(200);
    const ids = res.body.map((c) => c.id);
    expect(ids).toEqual(expect.arrayContaining([a.id, b.id, old.id]));
    // Vigentes primero
    expect(ids.indexOf(old.id)).toBeGreaterThan(ids.indexOf(a.id));
    const current = await api().get('/api/curricula?current=true');
    expect(current.body.every((c) => c.isCurrent)).toBe(true);

    const dup = await api().post('/api/curricula').set(auth(editor.token)).send({ name: 'Otro', code: a.code.toLowerCase(), year: 2020 });
    expect(dup.status).toBe(409);
    expect(dup.body.code).toBe('CURRICULUM_EXISTS');
  });

  it('solo quien tiene permisos crea pensums', async () => {
    const res = await api().post('/api/curricula').set(auth(student.token)).send({ name: 'Pensum X', code: `X-${unique()}`, year: 2020 });
    expect(res.status).toBe(403);
  });

  it('asignaturas manuales con reglas de prerrequisitos y unlocks derivados', async () => {
    const c = await newCurriculum();
    const s1 = await api().post(`/api/curricula/${c.id}/subjects`).set(auth(editor.token)).send(subject('MAT1', 1));
    expect(s1.status).toBe(201);
    const ok = await api().post(`/api/curricula/${c.id}/subjects`).set(auth(editor.token)).send(subject('MAT2', 2, { prerequisites: ['MAT1'] }));
    expect(ok.status).toBe(201);
    const mat1 = ok.body.subjects.find((s) => s.code === 'MAT1');
    expect(mat1.unlocks).toEqual(['MAT2']);
    expect(mat1.areaLabel).toBe('Matemáticas y Ciencias Básicas');
    expect(ok.body.totalCredits).toBe(6);

    const sameSemester = await api().post(`/api/curricula/${c.id}/subjects`).set(auth(editor.token)).send(subject('MAT3', 2, { prerequisites: ['MAT2'] }));
    expect(sameSemester.status).toBe(422);
    expect(sameSemester.body.fields.prerequisites).toMatch(/semestre anterior/);

    const missing = await api().post(`/api/curricula/${c.id}/subjects`).set(auth(editor.token)).send(subject('MAT4', 3, { prerequisites: ['NOPE'] }));
    expect(missing.status).toBe(422);

    // Mover MAT1 a un semestre >= que MAT2 rompería la dependencia
    const mat1Id = mat1.id;
    const move = await api().patch(`/api/curricula/${c.id}/subjects/${mat1Id}`).set(auth(editor.token)).send({ semester: 3 });
    expect(move.status).toBe(422);

    // Renombrar el código actualiza los prerrequisitos que lo usan
    const renamed = await api().patch(`/api/curricula/${c.id}/subjects/${mat1Id}`).set(auth(editor.token)).send({ code: 'MAT-01' });
    expect(renamed.status).toBe(200);
    expect(renamed.body.subjects.find((s) => s.code === 'MAT2').prerequisites).toEqual(['MAT-01']);

    // Borrar una asignatura la quita de los prerrequisitos
    const del = await api().delete(`/api/curricula/${c.id}/subjects/${mat1Id}`).set(auth(editor.token));
    expect(del.status).toBe(200);
    expect(del.body.subjects.find((s) => s.code === 'MAT2').prerequisites).toEqual([]);
  });
});

describe('pensum: carga masiva desde Excel', () => {
  it('importa el archivo completo (áreas por etiqueta, listas, electivas)', async () => {
    const c = await newCurriculum();
    const file = await workbook([
      ['ALG', 'Algoritmos', 1, 4, 'Ing. de Software y Programación', '', 'No', 'Bases', 'Variables; Ciclos'],
      ['EST', 'Estructuras de datos', 2, 4, 'software', 'ALG', '', '', ''],
      ['ELE1', 'Electiva I', 3, 3, 'matematicas y ciencias basicas', 'ALG, EST', 'Sí', '', ''],
    ]);
    const res = await importFile(c.id, file);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ created: 3, updated: 0 });
    const byCode = Object.fromEntries(res.body.curriculum.subjects.map((s) => [s.code, s]));
    expect(byCode.ALG.syllabusSummary).toEqual(['Variables', 'Ciclos']);
    expect(byCode.ELE1).toMatchObject({ area: 'math', isElective: true, prerequisites: ['ALG', 'EST'] });

    // merge: actualiza la existente y añade la nueva
    const merge = await importFile(c.id, await workbook([['ALG', 'Algoritmos I', 1, 3, 'software'], ['BD', 'Bases de datos', 3, 3, 'data', 'EST']]));
    expect(merge.body).toMatchObject({ created: 1, updated: 1 });
    expect(merge.body.curriculum.subjects).toHaveLength(4);

    // replace: deja solo lo del archivo
    const replace = await importFile(c.id, await workbook([['X1', 'Única', 1, 2, 'data']]), 'replace');
    expect(replace.body).toMatchObject({ created: 1, deleted: 4 });
    expect(replace.body.curriculum.subjects.map((s) => s.code)).toEqual(['X1']);
  });

  it('«Reemplazar todo» actualiza por código: conserva los recursos de la guía y avisa antes de borrar', async () => {
    const c = await newCurriculum();
    const first = await importFile(c.id, await workbook([['KEEP', 'Se queda', 1, 3, 'data'], ['GONE', 'Se va', 1, 3, 'data']]), 'replace');
    expect(first.status).toBe(200);
    const ids = Object.fromEntries(first.body.curriculum.subjects.map((s) => [s.code, s.id]));
    for (const code of ['KEEP', 'GONE']) {
      const res = await api().post(`/api/study-guides/subjects/${ids[code]}/resources`).set(auth(superadmin.token)).send({ type: 'video', title: `Recurso ${code}` });
      expect(res.status).toBe(201);
    }
    const file = await workbook([['KEEP', 'Se queda (renombrada)', 1, 4, 'data'], ['NEW', 'Nueva', 2, 3, 'data']]);

    // Vista previa: dice qué se borraría y no guarda nada
    const preview = await importFile(c.id, file, 'replace').field('dryRun', 'true');
    expect(preview.status).toBe(200);
    expect(preview.body).toMatchObject({ dryRun: true, created: 1, updated: 1, deleted: 1, deletedResources: 1 });
    expect(preview.body.removedSubjects).toEqual([{ code: 'GONE', name: 'Se va', resources: 1 }]);
    const unchanged = await api().get(`/api/curricula/${c.id}`).set(auth(editor.token));
    expect(unchanged.body.subjects.map((s) => s.code).sort()).toEqual(['GONE', 'KEEP']);

    const replace = await importFile(c.id, file, 'replace');
    expect(replace.body).toMatchObject({ created: 1, updated: 1, deleted: 1, deletedResources: 1 });
    const keep = replace.body.curriculum.subjects.find((s) => s.code === 'KEEP');
    expect(keep).toMatchObject({ id: ids.KEEP, name: 'Se queda (renombrada)', credits: 4 });

    const guide = await api().get(`/api/study-guides/${c.code}`).query({ semester: 1 });
    expect(guide.status).toBe(200);
    expect(guide.body.subjects.find((s) => s.code === 'KEEP').resources.map((r) => r.title)).toEqual(['Recurso KEEP']);
  });

  it('todo o nada: reporta errores por fila y no guarda', async () => {
    const c = await newCurriculum();
    const res = await importFile(c.id, await workbook([
      ['A1', 'Válida', 1, 3, 'software'],
      ['A1', 'Repetida', 2, 3, 'software'],
      ['B1', 'Área mala', 2, 3, 'Astronomía'],
      ['C1', 'Semestre malo', 15, 3, 'data'],
      ['D1', 'Prerrequisito posterior', 1, 3, 'data', 'A1'],
    ]));
    expect(res.status).toBe(422);
    expect(res.body.code).toBe('IMPORT_INVALID');
    const rows = res.body.details.errors.map((e) => e.row);
    expect(rows).toEqual(expect.arrayContaining([3, 4, 5, 6]));
    expect(res.body.details.errors.find((e) => e.row === 4).column).toBe('Área');

    const after = await api().get(`/api/curricula/${c.id}`);
    expect(after.body.subjects).toHaveLength(0);
  });

  it('rechaza archivos que no son Excel o sin columnas obligatorias', async () => {
    const c = await newCurriculum();
    const pdf = await api().post(`/api/curricula/${c.id}/import`).set(auth(editor.token))
      .attach('file', Buffer.from('%PDF-1.4\n%%EOF'), { filename: 'x.xlsx', contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    expect(pdf.status).toBe(400);
    expect(pdf.body.code).toBe('MIME_NOT_ALLOWED');

    const noArea = await importFile(c.id, await workbook([['A', 'Nombre', 1, 3]], ['Código', 'Nombre', 'Semestre', 'Créditos']));
    expect(noArea.status).toBe(400);
    expect(noArea.body.code).toBe('IMPORT_FORMAT');
    expect(noArea.body.message).toMatch(/Área/);

    expect((await importFile(c.id, await workbook([['A', 'B', 1, 1, 'data']]), 'merge', student.token)).status).toBe(403);
  });

  it('la plantilla y la exportación son libros de Excel reimportables', async () => {
    const c = await newCurriculum();
    await importFile(c.id, await workbook([['Z1', 'Zeta', 1, 2, 'data'], ['Z2', 'Zeta 2', 2, 2, 'data', 'Z1']]));
    const exported = await api().get(`/api/curricula/${c.id}/export`).set(auth(editor.token)).buffer(true)
      .parse((res, cb) => { const chunks = []; res.on('data', (d) => chunks.push(d)); res.on('end', () => cb(null, Buffer.concat(chunks))); });
    expect(exported.status).toBe(200);
    expect(exported.headers['content-type']).toMatch(/spreadsheetml/);

    const other = await newCurriculum();
    const re = await importFile(other.id, exported.body);
    expect(re.status).toBe(200);
    expect(re.body.curriculum.subjects.map((s) => s.code)).toEqual(['Z1', 'Z2']);

    expect((await api().get('/api/curricula/template').set(auth(editor.token))).status).toBe(200);
    expect((await api().get('/api/curricula/template')).status).toBe(401);
  });
});

describe('pie de página editable', () => {
  const footer = {
    description: 'Nuevo texto del pie.',
    addressLines: ['Bloque A'],
    contactEmail: 'ceis@unicartagena.edu.co',
    whatsappUrl: 'https://whatsapp.com/channel/0029VaCEIS',
    columns: [{ title: 'Enlaces', links: [{ label: 'Noticias', url: '/noticias' }, { label: 'SIA', url: 'https://sia.unicartagena.edu.co' }] }],
    copyright: '© {year} CEIS',
  };

  it('es público y trae el pie que el seeder cargó en la BD', async () => {
    const res = await api().get('/api/site/footer');
    expect(res.status).toBe(200);
    expect(res.body.columns.length).toBeGreaterThan(0);
  });

  it('solo el superadministrador lo edita y se valida cada enlace', async () => {
    expect((await api().put('/api/site/footer').set(auth(editor.token)).send(footer)).status).toBe(403);

    const bad = await api().put('/api/site/footer').set(auth(superadmin.token))
      .send({ ...footer, columns: [{ title: 'X', links: [{ label: 'Malo', url: 'javascript:alert(1)' }] }] });
    expect(bad.status).toBe(422);
    expect(bad.body.fields['columns.0.links.0.url']).toBeDefined();

    // El botón de WhatsApp solo acepta enlaces de canal o comunidad de WhatsApp
    const phishing = await api().put('/api/site/footer').set(auth(superadmin.token)).send({ ...footer, whatsappUrl: 'https://whatsapp.evil.com/channel/x' });
    expect(phishing.status).toBe(422);
    expect(phishing.body.fields.whatsappUrl).toBeDefined();

    const ok = await api().put('/api/site/footer').set(auth(superadmin.token)).send(footer);
    expect(ok.status).toBe(200);
    expect((await api().get('/api/site/footer')).body).toMatchObject(footer);
  });
});

describe('pensum: jornada y año de creación', () => {
  it('guarda la jornada, la deja diurna por defecto y no la cambia al editar otro campo', async () => {
    const night = await newCurriculum({ shift: 'night', year: 2021 });
    expect(night).toMatchObject({ shift: 'night', year: 2021 });
    expect((await newCurriculum()).shift).toBe('day');

    const edited = await api().patch(`/api/curricula/${night.id}`).set(auth(editor.token)).send({ name: `Editado ${unique()}` });
    expect(edited.status).toBe(200);
    expect(edited.body.shift).toBe('night');

    const list = await api().get('/api/curricula');
    expect(list.body.find((c) => c.id === night.id)?.shift ?? list.body.items?.find((c) => c.id === night.id)?.shift).toBe('night');
  });

  it('rechaza una jornada desconocida', async () => {
    const res = await api().post('/api/curricula').set(auth(editor.token)).send({
      name: `Pensum ${unique()}`, code: `P-${unique()}`, year: 2024, shift: 'tarde',
    });
    expect(res.status).toBe(422);
  });
});
