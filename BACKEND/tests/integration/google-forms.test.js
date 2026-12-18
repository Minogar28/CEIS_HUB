jest.mock('../../src/Integrations/google');

const google = require('../../src/Integrations/google');
const { api, createUser, auth, closeDb, cookieValue } = require('../helpers');
const { GoogleIntegration, AuditLog } = require('../../src/Models');
const { open } = require('../../src/Shared/secretBox');
const config = require('../../src/Config');

afterAll(closeDb);

const CLIENT = { clientId: '1234-abc.apps.googleusercontent.com', clientSecret: 'GOCSPX-secreto-de-prueba' };
const FOLDERS = [
  { id: 'carpeta-raiz-000001', name: 'CEIS', path: 'CEIS', url: 'https://drive.google.com/x' },
  { id: 'carpeta-actas-00002', name: 'Actas', path: 'CEIS / Actas', url: 'https://drive.google.com/y' },
];

const question = (overrides = {}) => ({ id: 'q1', title: '¿Qué semestre cursas?', type: 'choice', required: true, options: ['1', '2'], ...overrides });

/** Recorre el flujo OAuth como lo haría el navegador y deja la cuenta conectada. */
const connectAccount = async (token) => {
  google.exchangeCode.mockResolvedValue({ refreshToken: 'refresh-de-prueba', scope: 'drive forms', email: 'ceis@unicartagena.edu.co' });
  const start = await api().post('/api/integrations/google/connect').set(auth(token));
  expect(start.status).toBe(200);
  const state = new URL(start.body.url).searchParams.get('state');
  const nonce = cookieValue(start, 'ceis_google_oauth');
  return api().get('/api/integrations/google/callback').query({ code: 'codigo', state }).set('Cookie', `ceis_google_oauth=${nonce}`);
};

beforeEach(() => {
  google.authUrl.mockImplementation((creds, state) => `https://accounts.google.com/o/oauth2/v2/auth?state=${state}`);
});

beforeAll(async () => {
  await GoogleIntegration.destroy({ where: { companyId: config.companyId } });
});

describe('integración con Google', () => {
  it('solo quien edita la configuración la ve, y nunca devuelve secretos', async () => {
    const viewer = await createUser({ permissions: ['settings.read'] });
    expect((await api().get('/api/integrations/google').set(auth(viewer.token))).status).toBe(403);

    const { token } = await createUser({ roles: ['superadmin'] });
    const before = await api().get('/api/integrations/google').set(auth(token));
    expect(before.body).toMatchObject({ configured: false, connected: false });

    const bad = await api().put('/api/integrations/google').set(auth(token)).send({ clientId: 'no-es-un-cliente' });
    expect(bad.status).toBe(422);

    const saved = await api().put('/api/integrations/google').set(auth(token)).send(CLIENT);
    expect(saved.status).toBe(200);
    expect(saved.body).toMatchObject({ configured: true, credentialsSource: 'panel', hasClientSecret: true, clientId: CLIENT.clientId });
    expect(JSON.stringify(saved.body)).not.toContain(CLIENT.clientSecret);

    const row = await GoogleIntegration.findByPk(config.companyId);
    expect(row.clientSecretSealed).not.toContain(CLIENT.clientSecret);
    expect(open(row.clientSecretSealed)).toBe(CLIENT.clientSecret);
  });

  it('conecta la cuenta con OAuth: el state firmado debe coincidir con la cookie', async () => {
    const { token } = await createUser({ roles: ['superadmin'] });
    await api().put('/api/integrations/google').set(auth(token)).send(CLIENT);

    const start = await api().post('/api/integrations/google/connect').set(auth(token));
    const state = new URL(start.body.url).searchParams.get('state');
    const forged = await api().get('/api/integrations/google/callback').query({ code: 'x', state }).set('Cookie', 'ceis_google_oauth=otro');
    expect(forged.status).toBe(303);
    expect(forged.headers.location).toContain('google=estado-invalido');
    expect(google.exchangeCode).not.toHaveBeenCalled();

    const ok = await connectAccount(token);
    expect(ok.headers.location).toMatch(/\/admin\/configuracion\?google=conectado/);
    const row = await GoogleIntegration.findByPk(config.companyId);
    expect(open(row.refreshTokenSealed)).toBe('refresh-de-prueba');

    const status = await api().get('/api/integrations/google').set(auth(token));
    expect(status.body).toMatchObject({ connected: true, accountEmail: 'ceis@unicartagena.edu.co' });
    expect(JSON.stringify(status.body)).not.toContain('refresh-de-prueba');
  });

  it('sincroniza carpetas y crea documentos solo en carpetas conocidas', async () => {
    const { token } = await createUser({ roles: ['superadmin'] });
    await api().put('/api/integrations/google').set(auth(token)).send(CLIENT);
    await connectAccount(token);

    google.getFolder.mockResolvedValue({ id: FOLDERS[0].id, name: 'CEIS' });
    google.listFolders.mockResolvedValue(FOLDERS);
    await api().put('/api/integrations/google').set(auth(token)).send({ rootFolderId: FOLDERS[0].id });
    const synced = await api().post('/api/integrations/google/sync').set(auth(token));
    expect(synced.status).toBe(200);
    expect(synced.body.folders).toHaveLength(2);
    expect(google.listFolders).toHaveBeenCalledWith(expect.objectContaining({ refreshToken: 'refresh-de-prueba' }), FOLDERS[0].id);

    const uploader = await createUser({ permissions: ['documents.upload', 'documents.read'] });
    const list = await api().get('/api/integrations/google/folders').set(auth(uploader.token));
    expect(list.body).toMatchObject({ connected: true, defaultFolderId: FOLDERS[0].id });

    const outside = await api().post('/api/integrations/google/documents').set(auth(uploader.token))
      .send({ title: 'Acta de prueba', kind: 'document', folderId: 'carpeta-ajena-99999' });
    expect(outside.status).toBe(422);

    google.createFile.mockResolvedValue({ id: 'doc1', name: 'Acta de prueba', url: 'https://docs.google.com/document/d/doc1' });
    const created = await api().post('/api/integrations/google/documents').set(auth(uploader.token))
      .send({ title: 'Acta de prueba', kind: 'document', folderId: FOLDERS[1].id, content: 'Primer punto <b>&\n\nSegundo' });
    expect(created.status).toBe(201);
    const args = google.createFile.mock.calls.at(-1)[1];
    expect(args).toMatchObject({ name: 'Acta de prueba', kind: 'document', folderId: FOLDERS[1].id });
    expect(args.html).toContain('&lt;b&gt;&amp;');

    expect((await AuditLog.count({ where: { action: 'integrations.google.create_file' } }))).toBeGreaterThan(0);
  });

  it('desconectar revoca el token y olvida las carpetas', async () => {
    const { token } = await createUser({ roles: ['superadmin'] });
    await api().put('/api/integrations/google').set(auth(token)).send(CLIENT);
    await connectAccount(token);
    google.revoke.mockResolvedValue();
    const res = await api().delete('/api/integrations/google').set(auth(token));
    expect(res.body).toMatchObject({ connected: false, folders: [] });
    expect(google.revoke).toHaveBeenCalled();
    const doc = await api().post('/api/integrations/google/documents').set(auth(token)).send({ title: 'Otro', kind: 'document' });
    expect(doc.body.code).toBe('GOOGLE_NOT_CONNECTED');
  });
});

describe('formularios', () => {
  it('crea, valida, publica en Google Forms, cierra y cuenta respuestas', async () => {
    const { token } = await createUser({ roles: ['superadmin'] });
    await api().put('/api/integrations/google').set(auth(token)).send(CLIENT);
    await connectAccount(token);

    const invalid = await api().post('/api/forms').set(auth(token)).send({ title: 'Encuesta', questions: [question({ options: ['solo una'] })] });
    expect(invalid.status).toBe(422);

    const created = await api().post('/api/forms').set(auth(token))
      .send({ title: 'Encuesta de bienestar', description: 'Cuéntanos', questions: [question(), question({ id: 'q2', type: 'paragraph', options: [] })] });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ status: 'borrador', googleFormId: null });
    const id = created.body.id;

    google.publishForm.mockResolvedValue({ formId: 'gform1', responderUrl: 'https://docs.google.com/forms/d/e/x/viewform', editUrl: 'https://docs.google.com/forms/d/gform1/edit' });
    const published = await api().post(`/api/forms/${id}/publish`).set(auth(token));
    expect(published.status).toBe(200);
    expect(published.body).toMatchObject({ status: 'publicado', googleFormId: 'gform1', hasUnpublishedChanges: false });
    expect(google.publishForm.mock.calls.at(-1)[1].questions).toHaveLength(2);

    const edited = await api().patch(`/api/forms/${id}`).set(auth(token)).send({ title: 'Encuesta de bienestar 2027', showOnSite: true });
    expect(edited.body.hasUnpublishedChanges).toBe(true);

    const visible = await api().get('/api/forms/public');
    expect(visible.body.some((f) => f.id === id && f.url.includes('viewform'))).toBe(true);

    google.setAccepting.mockResolvedValue();
    const closed = await api().post(`/api/forms/${id}/close`).set(auth(token));
    expect(closed.body.status).toBe('cerrado');
    expect(google.setAccepting).toHaveBeenLastCalledWith(expect.anything(), 'gform1', false);
    expect((await api().get('/api/forms/public')).body.some((f) => f.id === id)).toBe(false);

    google.countResponses.mockResolvedValue(7);
    const counted = await api().post(`/api/forms/${id}/responses/sync`).set(auth(token));
    expect(counted.body.responses).toBe(7);

    expect((await api().delete(`/api/forms/${id}`).set(auth(token))).status).toBe(204);
  });

  it('sin permisos no se gestionan; sin preguntas no se publica', async () => {
    const reader = await createUser({ permissions: ['forms.read'] });
    expect((await api().post('/api/forms').set(auth(reader.token)).send({ title: 'Nada' })).status).toBe(403);

    const admin = await createUser({ roles: ['admin-ceis'] });
    const created = await api().post('/api/forms').set(auth(admin.token)).send({ title: 'Vacío' });
    expect(created.status).toBe(201);
    const res = await api().post(`/api/forms/${created.body.id}/publish`).set(auth(admin.token));
    expect(res.status).toBe(422);
  });
});
