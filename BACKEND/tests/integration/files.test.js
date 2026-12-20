const { api, createUser, auth, unique, closeDb } = require('../helpers');
const { MediaFile } = require('../../src/Models');

afterAll(closeDb);

const PNG = Buffer.from('89504E470D0A1A0A0000000D49484452000000010000000108060000001F15C4890000000D4944415478DA63FCCF00000301010018DD8DB00000000049454E44AE426082', 'hex');
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF');

const findFile = (publicId) => MediaFile.findOne({ where: { publicId } });

let editor;
let boardEditor;
let reader;
beforeAll(async () => {
  editor = await createUser({ permissions: ['news.create', 'news.update', 'news.delete', 'events.create', 'events.update'] });
  boardEditor = await createUser({ permissions: ['ceis_members.create', 'ceis_members.update', 'ceis_members.delete'] });
  reader = await createUser({ roles: ['estudiante'] });
});

const uploadImage = (token, buffer = PNG, filename = 'foto.png', contentType = 'image/png') =>
  api().post('/api/files/images').set(auth(token)).attach('file', buffer, { filename, contentType });

const attach = (token, entity, entityId, buffer = PDF, filename = 'bases.pdf', contentType = 'application/pdf') =>
  api().post('/api/files/attachments').set(auth(token)).field('entity', entity).field('entityId', String(entityId))
    .attach('file', buffer, { filename, contentType });

const createNews = async (extra = {}) => {
  const res = await api().post('/api/news').set(auth(editor.token)).send({
    title: `Noticia con archivos ${unique()}`,
    category: 'CEIS',
    author: { name: 'Equipo CEIS', role: 'Comunicaciones' },
    excerpt: 'Resumen suficientemente largo para la validación.',
    content: 'Contenido suficientemente largo para pasar la validación del servidor.',
    ...extra,
  });
  expect(res.status).toBe(201);
  return res.body;
};

describe('archivos públicos: fotos y adjuntos', () => {
  it('sube una foto, se sirve sin sesión y la acepta como imageUrl', async () => {
    const up = await uploadImage(editor.token);
    expect(up.status).toBe(201);
    expect(up.body).toMatchObject({ kind: 'image', mimeType: 'image/png', url: `/api/files/${up.body.id}` });

    const img = await api().get(up.body.url);
    expect(img.status).toBe(200);
    expect(img.headers['content-type']).toBe('image/png');
    expect(img.headers['cross-origin-resource-policy']).toBe('cross-origin');

    const news = await createNews({ imageUrl: up.body.url });
    expect(news.imageUrl).toBe(up.body.url);
  });

  it('borrar una noticia no deja sin foto a otra que usa la misma; la última en irse la libera', async () => {
    const up = await uploadImage(editor.token);
    const a = await createNews({ imageUrl: up.body.url });
    const b = await createNews({ imageUrl: up.body.url });

    expect((await api().delete(`/api/news/${a.id}`).set(auth(editor.token))).status).toBe(204);
    expect(await findFile(up.body.id)).not.toBeNull();
    expect((await api().get(up.body.url)).status).toBe(200);

    // También al cambiar la portada de la otra: si nadie más la usa, se libera
    const other = await uploadImage(editor.token);
    const c = await createNews({ imageUrl: up.body.url });
    const patched = await api().patch(`/api/news/${b.id}`).set(auth(editor.token)).send({ imageUrl: other.body.url });
    expect(patched.status).toBe(200);
    expect(await findFile(up.body.id)).not.toBeNull();

    expect((await api().delete(`/api/news/${c.id}`).set(auth(editor.token))).status).toBe(204);
    expect(await findFile(up.body.id)).toBeNull();
  });

  it('rechaza fotos que no son imagen o sin permiso de contenido', async () => {
    const pdfAsImage = await uploadImage(editor.token, PDF, 'foto.png', 'image/png');
    expect(pdfAsImage.status).toBe(400);
    expect(pdfAsImage.body.code).toBe('MIME_NOT_ALLOWED');

    expect((await uploadImage(reader.token)).status).toBe(403);
    expect((await api().post('/api/files/images').attach('file', PNG, 'x.png')).status).toBe(401);
  });

  it('la Junta Directiva usa foto de perfil y al reemplazarla se libera la anterior', async () => {
    const first = await uploadImage(boardEditor.token);
    const period = await api().post('/api/ceis/board-periods').set(auth(boardEditor.token))
      .send({ name: `Periodo ${unique()}`, startDate: '2025-01-01' });
    const member = await api().post('/api/ceis/board-members').set(auth(boardEditor.token)).send({
      name: `Integrante ${unique()}`, role: 'Vocal', semester: 5, email: `vocal.${unique()}@unicartagena.edu.co`, studentCode: '0222018888',
      bio: 'Biografía breve del integrante.', avatar: first.body.url, isExecutive: false, periodId: period.body.id,
    });
    expect(member.status).toBe(201);
    expect(member.body.avatar).toBe(first.body.url);

    const second = await uploadImage(boardEditor.token);
    const updated = await api().patch(`/api/ceis/board-members/${member.body.id}`).set(auth(boardEditor.token)).send({ avatar: second.body.url });
    expect(updated.body.avatar).toBe(second.body.url);
    expect(await findFile(first.body.id)).toBeNull();
    expect((await api().get(first.body.url)).status).toBe(404);

    await api().delete(`/api/ceis/board-members/${member.body.id}`).set(auth(boardEditor.token));
    expect(await findFile(second.body.id)).toBeNull();
  });

  it('rechaza rutas de imagen que no son de /api/files', async () => {
    const res = await api().post('/api/news').set(auth(editor.token)).send({
      title: 'Noticia con imagen inválida', category: 'CEIS', author: { name: 'Equipo CEIS' },
      excerpt: 'Resumen suficientemente largo para la validación.',
      content: 'Contenido suficientemente largo para pasar la validación del servidor.',
      imageUrl: '/api/documents/1/download',
    });
    expect(res.status).toBe(422);
    expect(res.body.fields.imageUrl).toBeDefined();
  });

  it('adjunta PDF y Word a una noticia, los lista en público y se borran con ella', async () => {
    const news = await createNews();
    const pdf = await attach(editor.token, 'news', news.id);
    expect(pdf.status).toBe(201);
    expect(pdf.body).toMatchObject({ kind: 'attachment', name: 'bases.pdf', mimeType: 'application/pdf' });

    const png = await attach(editor.token, 'news', news.id, PNG, 'foto.png', 'image/png');
    expect(png.status).toBe(400);
    expect(png.body.code).toBe('MIME_NOT_ALLOWED');

    const list = await api().get(`/api/files?entity=news&entityId=${news.id}`);
    expect(list.status).toBe(200);
    expect(list.body.map((f) => f.name)).toEqual(['bases.pdf']);

    const dl = await api().get(`${pdf.body.url}?download=1`);
    expect(dl.status).toBe(200);
    expect(dl.headers['content-disposition']).toMatch(/^attachment/);

    await api().delete(`/api/news/${news.id}`).set(auth(editor.token));
    expect(await findFile(pdf.body.id)).toBeNull();
  });

  it('permisos de adjuntos: por tipo de registro y solo sobre registros existentes', async () => {
    const news = await createNews();
    expect((await attach(reader.token, 'news', news.id)).status).toBe(403);
    expect((await attach(boardEditor.token, 'news', news.id)).status).toBe(403);
    expect((await attach(editor.token, 'news', 999999)).status).toBe(404);
    expect((await attach(editor.token, 'seedbeds', 1)).status).toBe(403);

    const pdf = await attach(editor.token, 'news', news.id);
    expect((await api().delete(`/api/files/${pdf.body.id}`).set(auth(reader.token))).status).toBe(403);
    expect((await api().delete(`/api/files/${pdf.body.id}`).set(auth(editor.token))).status).toBe(204);
    expect((await api().get(`/api/files?entity=news&entityId=${news.id}`)).body).toEqual([]);
  });

  it('los eventos aceptan foto de portada', async () => {
    const up = await uploadImage(editor.token);
    const res = await api().post('/api/events').set(auth(editor.token)).send({
      title: `Evento con portada ${unique()}`, type: 'Taller', startDate: '2027-03-10',
      description: 'Descripción del evento con portada.', imageUrl: up.body.url,
    });
    expect(res.status).toBe(201);
    expect(res.body.imageUrl).toBe(up.body.url);
  });

  it('la URL usa un identificador aleatorio: el id interno no sirve', async () => {
    const up = await uploadImage(editor.token);
    expect(up.body.url).toMatch(/^\/api\/files\/[0-9a-f-]{36}$/);
    const row = await findFile(up.body.id);
    expect((await api().get(`/api/files/${row.id}`)).status).toBe(422);
  });

  it('publica las fotos sin metadatos', async () => {
    const text = Buffer.from('GPS 10.39 -75.47');
    const chunk = Buffer.concat([Buffer.from([0, 0, 0, text.length]), Buffer.from('tEXt'), text, Buffer.alloc(4)]);
    const up = await uploadImage(editor.token, Buffer.concat([PNG.subarray(0, 33), chunk, PNG.subarray(33)]));
    const img = await api().get(up.body.url).buffer(true).parse((res, done) => {
      const parts = [];
      res.on('data', (d) => parts.push(d)).on('end', () => done(null, Buffer.concat(parts)));
    });
    expect(img.body.equals(PNG)).toBe(true);
    expect(up.body.size).toBe(PNG.length);
  });
});
