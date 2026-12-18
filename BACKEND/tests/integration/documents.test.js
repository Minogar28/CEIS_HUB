const fs = require('fs');
const path = require('path');
const config = require('../../src/Config');
const { api, createUser, auth, unique, closeDb } = require('../helpers');

afterAll(closeDb);

const PNG = Buffer.from('89504E470D0A1A0A0000000D49484452000000010000000108060000001F15C4890000000D4944415478DA63FCCF00000301010018DD8DB00000000049454E44AE426082', 'hex');
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF');
const EXE = Buffer.concat([Buffer.from('MZ'), Buffer.alloc(200, 1)]);

let editor;
let reader;
beforeAll(async () => {
  editor = await createUser({ permissions: ['documents.read', 'documents.upload', 'documents.update', 'documents.delete'] });
  reader = await createUser({ roles: ['estudiante'] });
});

const folder = async (name, parentId = null) => {
  const res = await api().post('/api/documents/folders').set(auth(editor.token)).send({ name, parentId });
  expect(res.status).toBe(201);
  return res.body;
};

const uploadFile = (buffer, filename, contentType, fields = {}) => {
  let req = api().post('/api/documents/upload').set(auth(editor.token));
  Object.entries(fields).forEach(([k, v]) => { req = req.field(k, v); });
  return req.attach('file', buffer, { filename, contentType });
};

describe('gestión documental', () => {
  it('carpetas: crear, duplicado, migas de pan y orden', async () => {
    const root = await folder(`Actas ${unique()}`);
    const child = await folder('2026', root.id);
    const dup = await api().post('/api/documents/folders').set(auth(editor.token)).send({ name: '2026', parentId: root.id });
    expect(dup.status).toBe(409);
    expect(dup.body.code).toBe('FOLDER_EXISTS');

    await uploadFile(PDF, 'acta.pdf', 'application/pdf', { parentId: root.id });
    const listing = await api().get(`/api/documents?parentId=${root.id}`).set(auth(reader.token));
    expect(listing.status).toBe(200);
    expect(listing.body.breadcrumbs).toEqual([
      { id: null, name: 'Documentos del CEIS' },
      { id: root.id, name: root.name },
    ]);
    expect(listing.body.items.map((i) => i.kind)).toEqual(['folder', 'file']);
    expect(listing.body.items[0].id).toBe(child.id);

    const nested = await api().get(`/api/documents?parentId=${child.id}`).set(auth(reader.token));
    expect(nested.body.breadcrumbs.map((b) => b.name)).toEqual(['Documentos del CEIS', root.name, '2026']);
  });

  it('subida: valida firma binaria, sanea el nombre y permite descargar', async () => {
    const res = await uploadFile(PNG, '../../etc/logo.png', 'image/png', { category: 'General', description: 'Logo' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ name: 'logo.png', kind: 'file', mimeType: 'image/png', category: 'General', parentId: null });
    expect(res.body.previewUrl).toMatch(/\/api\/documents\/\d+\/preview\?exp=\d+&sig=/);
    expect(res.body.thumbnailUrl).toBe(res.body.previewUrl);
    expect(res.body.owner.id).toBe(String(editor.user.id));

    const download = await api().get(`/api/documents/${res.body.id}/download`).set(auth(reader.token)).buffer(true).parse((r, cb) => {
      const chunks = [];
      r.on('data', (c) => chunks.push(c));
      r.on('end', () => cb(null, Buffer.concat(chunks)));
    });
    expect(download.status).toBe(200);
    expect(download.headers['content-disposition']).toMatch(/attachment; filename="logo.png"/);
    expect(Buffer.compare(download.body, PNG)).toBe(0);

    const preview = await api().get(res.body.previewUrl);
    expect(preview.status).toBe(200);
    expect(preview.headers['content-type']).toBe('image/png');

    const tampered = await api().get(res.body.previewUrl.replace(/sig=.*/, 'sig=falsa'));
    expect(tampered.status).toBe(403);
  });

  it('rechaza un ejecutable disfrazado de PDF (400 MIME_NOT_ALLOWED)', async () => {
    const res = await uploadFile(EXE, 'estatuto.pdf', 'application/pdf');
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('MIME_NOT_ALLOWED');
  });

  it('conserva tildes en el nombre del archivo', async () => {
    const res = await uploadFile(PDF, 'Acta reunión año.pdf', 'application/pdf');
    expect(res.body.name).toBe('Acta reunión año.pdf');
  });

  it('acepta texto plano sin firma', async () => {
    const res = await uploadFile(Buffer.from('hola,mundo\n1,2\n'), 'datos.csv', 'text/csv');
    expect(res.status).toBe(201);
    expect(res.body.mimeType).toBe('text/csv');
  });

  it('413 si supera el tamaño máximo', async () => {
    const big = Buffer.concat([PDF, Buffer.alloc(config.storage.maxUploadBytes + 10)]);
    const res = await uploadFile(big, 'grande.pdf', 'application/pdf');
    expect(res.status).toBe(413);
  });

  it('400 si el parentId no es una carpeta válida', async () => {
    const res = await uploadFile(PDF, 'x.pdf', 'application/pdf', { parentId: '999999' });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('PARENT_NOT_FOUND');
  });

  it('renombra, mueve, impide ciclos y busca en todo el árbol', async () => {
    const a = await folder(`A ${unique()}`);
    const b = await folder('B', a.id);
    const file = (await uploadFile(PDF, 'reglamento.pdf', 'application/pdf')).body;

    const moved = await api().patch(`/api/documents/${file.id}`).set(auth(editor.token)).send({ parentId: b.id, name: `Reglamento ${unique()}.pdf` });
    expect(moved.status).toBe(200);
    expect(moved.body.parentId).toBe(b.id);

    const cycle = await api().patch(`/api/documents/${a.id}`).set(auth(editor.token)).send({ parentId: b.id });
    expect(cycle.body.code).toBe('INVALID_MOVE');

    const found = await api().get(`/api/documents/search?q=${encodeURIComponent(moved.body.name.slice(0, 15))}`).set(auth(reader.token));
    expect(found.body.map((d) => d.id)).toContain(file.id);
  });

  it('borra carpetas en cascada, incluidos los binarios', async () => {
    const root = await folder(`Borrar ${unique()}`);
    const sub = await folder('sub', root.id);
    const file = (await uploadFile(PDF, 'x.pdf', 'application/pdf', { parentId: sub.id })).body;
    const { Document } = require('../../src/Models');
    const externalId = (await Document.findByPk(file.id)).externalId;
    expect(fs.existsSync(path.join(config.storage.localDir, externalId))).toBe(true);

    expect((await api().delete(`/api/documents/${root.id}`).set(auth(editor.token))).status).toBe(204);
    expect((await api().get(`/api/documents/${file.id}`).set(auth(editor.token))).status).toBe(404);
    expect(fs.existsSync(path.join(config.storage.localDir, externalId))).toBe(false);
  });

  it('permisos: lectura sí, escritura no para estudiante; 401 sin sesión', async () => {
    expect((await api().get('/api/documents')).status).toBe(401);
    expect((await api().get('/api/documents').set(auth(reader.token))).status).toBe(200);
    const res = await api().post('/api/documents/folders').set(auth(reader.token)).send({ name: 'x' });
    expect(res.status).toBe(403);
  });

  it('solo los documentos publicados se ven y descargan sin sesión', async () => {
    const name = `Estatuto ${unique()}.pdf`;
    const file = (await uploadFile(PDF, name, 'application/pdf', { category: 'Estatutos', description: 'Norma del consejo' })).body;
    const listed = async () => (await api().get('/api/documents/public')).body.find((d) => d.id === file.id);
    const publish = (token, isPublic) => api().patch(`/api/documents/${file.id}`).set(auth(token)).send({ isPublic });

    expect(file.isPublic).toBe(false);
    expect(await listed()).toBeUndefined();
    expect((await api().get(`/api/documents/public/${file.id}`)).status).toBe(404);

    expect((await publish(reader.token, true)).status).toBe(403);
    expect((await publish(editor.token, true)).body.isPublic).toBe(true);
    const item = await listed();
    expect(item).toMatchObject({ name, category: 'Estatutos', description: 'Norma del consejo', url: `/api/documents/public/${file.id}` });
    expect(item).not.toHaveProperty('owner');
    const download = await api().get(item.url);
    expect(download.status).toBe(200);
    expect(download.headers['content-disposition']).toMatch(/^attachment/);

    await publish(editor.token, false);
    expect((await api().get(item.url)).status).toBe(404);
  });

  it('no se puede publicar una carpeta', async () => {
    const dir = await folder(`Interna ${unique()}`);
    const res = await api().patch(`/api/documents/${dir.id}`).set(auth(editor.token)).send({ isPublic: true });
    expect(res.status).toBe(400);
  });
});
