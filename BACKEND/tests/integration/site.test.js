const { api, createUser, auth, closeDb } = require('../helpers');

afterAll(closeDb);

let admin;
let editor;
beforeAll(async () => {
  admin = await createUser({ roles: ['superadmin'] });
  editor = await createUser({ permissions: ['settings.read', 'news.create'] });
});

const put = (module, sections, token = admin.token) => api().put(`/api/site/modules/${module}`).set(auth(token)).send({ sections });
const modules = async () => (await api().get('/api/site/modules')).body;
const PNG = Buffer.from('89504E470D0A1A0A0000000D49484452000000010000000108060000001F15C4890000000D4944415478DA63FCCF00000301010018DD8DB00000000049454E44AE426082', 'hex');

describe('personalización de módulos', () => {
  it('devuelve el contenido que el seeder cargó en la BD para todas las páginas', async () => {
    const body = await modules();
    expect(Object.keys(body).sort()).toEqual(['about', 'calendar', 'curriculum', 'events', 'home', 'news', 'seedbeds', 'studyguide']);
    expect(body.home.map((s) => s.key)).toEqual(['hero', 'events', 'news', 'contact']);
    expect(body.home.every((s) => s.visible)).toBe(true);
    expect(body.about.find((s) => s.key === 'committees').items[0].points.length).toBeGreaterThan(0);
  });

  it('guarda textos, visibilidad y orden; las omitidas vuelven vacías y ocultas, sin texto inventado', async () => {
    const { home } = await modules();
    const news = { ...home.find((s) => s.key === 'news'), title: 'Lo último' };
    const events = { ...home.find((s) => s.key === 'events'), visible: false };
    const res = await put('home', [news, events]);
    expect(res.status).toBe(200);

    const saved = (await modules()).home;
    expect(saved.map((s) => s.key)).toEqual(['news', 'events', 'hero', 'contact']);
    expect(saved[0].title).toBe('Lo último');
    expect(saved[1].visible).toBe(false);
    expect(saved[2]).toMatchObject({ key: 'hero', visible: false, title: '', subtitle: '', items: [] });

    const reset = await api().delete('/api/site/modules/home').set(auth(admin.token));
    expect(reset.body.map((s) => s.key)).toEqual(home.map((s) => s.key));
    expect((await modules()).home).toEqual(home);
  });

  it('la historia del CEIS guarda un texto largo con sus párrafos', async () => {
    const body = 'Todo empezó en 1990.\n\nHoy seguimos.';
    expect((await put('about', [{ key: 'history', title: 'Historia', body }])).status).toBe(200);
    expect((await modules()).about[0]).toMatchObject({ key: 'history', body, items: [] });
    expect((await put('about', [{ key: 'history', body: 'a'.repeat(6001) }])).body.fields['sections.0.body']).toBeDefined();
    await api().delete('/api/site/modules/about').set(auth(admin.token));
  });

  it('exige settings.update y valida secciones, enlaces e imágenes', async () => {
    expect((await put('home', [], editor.token)).status).toBe(403);
    expect((await api().put('/api/site/modules/home').send({ sections: [] })).status).toBe(401);
    expect((await put('inventado', [])).status).toBe(422);
    expect((await put('home', [{ key: 'board' }])).status).toBe(422);
    expect((await put('home', [{ key: 'hero' }, { key: 'hero' }])).status).toBe(422);

    const bad = await put('about', [{ key: 'pillars', items: [{ title: 'X', url: 'javascript:alert(1)', image: '/etc/passwd' }] }]);
    expect(bad.status).toBe(422);
    expect(bad.body.fields['sections.0.items.0.url']).toBeDefined();
    expect(bad.body.fields['sections.0.items.0.image']).toBeDefined();
  });

  it('al reemplazar una imagen de una sección se borra la anterior', async () => {
    const image = async () =>
      (await api().post('/api/files/images').set(auth(admin.token)).attach('file', PNG, { filename: 'logo.png', contentType: 'image/png' })).body.url;
    const [first, second] = [await image(), await image()];
    const section = (url) => [{ key: 'directorates', title: 'Direcciones', items: [{ title: 'Bienestar', image: url }] }];
    expect((await put('about', section(first))).status).toBe(200);
    expect((await put('about', section(second))).status).toBe(200);
    expect((await api().get(first)).status).toBe(404);
    expect((await api().get(second)).status).toBe(200);
    await api().delete('/api/site/modules/about').set(auth(admin.token));
    expect((await api().get(second)).status).toBe(404);
  });
});

describe('fotos de grupo y recuerdos', () => {
  const image = async () =>
    (await api().post('/api/files/images').set(auth(admin.token)).attach('file', PNG, { filename: 'foto.png', contentType: 'image/png' })).body.url;

  it('"Recuerdos" guarda varias fotos con su pie, es público y libera las que se quitan', async () => {
    const [a, b] = [await image(), await image()];
    const photos = [{ image: a, caption: 'Hackathon 2025' }, { image: b, caption: '' }];
    expect((await api().put('/api/site/memories').set(auth(editor.token)).send({ photos })).status).toBe(403);
    const saved = await api().put('/api/site/memories').set(auth(admin.token)).send({ photos });
    expect(saved.status).toBe(200);
    expect((await api().get('/api/site/memories')).body).toEqual(photos);

    expect((await api().put('/api/site/memories').set(auth(admin.token)).send({ photos: [photos[1]] })).status).toBe(200);
    expect((await api().get(a)).status).toBe(404);
    expect((await api().get(b)).status).toBe(200);
    const bad = await api().put('/api/site/memories').set(auth(admin.token)).send({ photos: [{ image: '/etc/passwd' }] });
    expect(bad.status).toBe(422);
  });

  it('un periodo guarda varias fotos de grupo y suelta las que se quitan', async () => {
    const [a, b] = [await image(), await image()];
    const period = await api().post('/api/ceis/board-periods').set(auth(admin.token))
      .send({ name: `Fotos ${Date.now()}`, startDate: '2024-01-01', groupPhotos: [a, b] });
    expect(period.status).toBe(201);
    expect(period.body.groupPhotos).toEqual([a, b]);
    const updated = await api().patch(`/api/ceis/board-periods/${period.body.id}`).set(auth(admin.token)).send({ groupPhotos: [b] });
    expect(updated.body.groupPhotos).toEqual([b]);
    expect((await api().get(a)).status).toBe(404);
    await api().delete(`/api/ceis/board-periods/${period.body.id}`).set(auth(admin.token));
    expect((await api().get(b)).status).toBe(404);
  });
});

describe('animación del sitio', () => {
  const GIF = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
  const upload = (token = admin.token, buffer = GIF, path = '/api/files/animations') =>
    api().post(path).set(auth(token)).attach('file', buffer, { filename: 'gato.gif', contentType: 'image/gif' });
  const save = (body, token = admin.token) => api().put('/api/site/mascot').set(auth(token)).send(body);
  const current = async () => (await api().get('/api/site/mascot')).body;

  it('sin configurar muestra la del gato', async () => {
    expect(await current()).toEqual({ selected: 'gato', gifs: [] });
  });

  it('solo admite GIF, solo con settings.update y solo como animación', async () => {
    expect((await upload(editor.token)).status).toBe(403);
    expect((await upload(admin.token, PNG)).body.code).toBe('MIME_NOT_ALLOWED');
    expect((await upload(admin.token, GIF, '/api/files/images')).body.code).toBe('MIME_NOT_ALLOWED');
    expect((await upload(admin.token, GIF, '/api/documents/upload')).body.code).toBe('MIME_NOT_ALLOWED');
  });

  it('elige un GIF subido, lo sirve al público y lo borra al quitarlo', async () => {
    const { body, status } = await upload();
    expect(status).toBe(201);
    const value = { selected: body.url, gifs: [{ image: body.url, name: body.name }] };
    expect((await save(value, editor.token)).status).toBe(403);
    expect((await save(value)).status).toBe(200);
    expect(await current()).toEqual(value);
    const file = await api().get(body.url);
    expect(file.headers['content-type']).toBe('image/gif');
    expect(file.headers['content-disposition']).toMatch(/^inline/);

    // No se puede dejar elegido un GIF que ya no está en la lista
    expect((await save({ selected: body.url, gifs: [] })).body.fields.selected).toBeDefined();
    expect((await save({ selected: 'navidad', gifs: [] })).status).toBe(200);
    expect((await api().get(body.url)).status).toBe(404);
    expect((await save({ selected: 'inventada', gifs: [] })).status).toBe(422);
    expect((await save({ selected: 'ninguna', gifs: [] })).status).toBe(200);
    expect((await save({ selected: 'gato', gifs: [{ image: 'https://x.co/a.gif', name: 'a' }] })).status).toBe(422);
  });
});
