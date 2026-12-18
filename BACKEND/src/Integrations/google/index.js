const { OAuth2Client } = require('google-auth-library');

/**
 * Adaptador de las APIs de Google (Drive y Forms) con la cuenta conectada por OAuth.
 * Los services no importan googleapis: las pruebas sustituyen este módulo.
 */
const SCOPES = [
  'openid',
  'email',
  // Ver y crear archivos en las carpetas que ya tienes (no solo las creadas por la app)
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/forms.body',
  'https://www.googleapis.com/auth/forms.responses.readonly',
];

const FOLDER = 'application/vnd.google-apps.folder';
const KINDS = {
  document: 'application/vnd.google-apps.document',
  spreadsheet: 'application/vnd.google-apps.spreadsheet',
  presentation: 'application/vnd.google-apps.presentation',
};

const oauthClient = ({ clientId, clientSecret, redirectUri }) => new OAuth2Client({ clientId, clientSecret, redirectUri });

const authUrl = (credentials, state) =>
  oauthClient(credentials).generateAuthUrl({
    access_type: 'offline',
    // Fuerza el refresh token aunque la cuenta ya hubiera autorizado antes
    prompt: 'consent',
    include_granted_scopes: true,
    scope: SCOPES,
    state,
  });

/** Cambia el código de la redirección por tokens y lee el correo de la cuenta. */
const exchangeCode = async (credentials, code) => {
  const client = oauthClient(credentials);
  const { tokens } = await client.getToken(code);
  let email = null;
  if (tokens.id_token) {
    const ticket = await client.verifyIdToken({ idToken: tokens.id_token, audience: credentials.clientId });
    email = ticket.getPayload().email || null;
  }
  return { refreshToken: tokens.refresh_token || null, scope: tokens.scope || SCOPES.join(' '), email };
};

const revoke = async (credentials, refreshToken) => {
  await oauthClient(credentials).revokeToken(refreshToken);
};

const authed = (credentials, refreshToken) => {
  const client = oauthClient(credentials);
  client.setCredentials({ refresh_token: refreshToken });
  return client;
};
const driveOf = (auth) => require('@googleapis/drive').drive({ version: 'v3', auth });
const formsOf = (auth) => require('@googleapis/forms').forms({ version: 'v1', auth });
const common = { supportsAllDrives: true, includeItemsFromAllDrives: true };

/** Carpetas bajo la raíz (o en "Mi unidad"), hasta 3 niveles y 300 carpetas. */
const listFolders = async (session, rootFolderId) => {
  const drive = driveOf(authed(session.credentials, session.refreshToken));
  const out = [];
  let level = [{ id: rootFolderId || 'root', path: '' }];
  for (let depth = 0; depth < 3 && level.length && out.length < 300; depth++) {
    const next = [];
    for (const parent of level) {
      let pageToken;
      do {
        const res = await drive.files.list({
          ...common,
          q: `'${parent.id}' in parents and mimeType = '${FOLDER}' and trashed = false`,
          fields: 'nextPageToken, files(id, name, webViewLink)',
          orderBy: 'name',
          pageSize: 100,
          pageToken,
        });
        for (const f of res.data.files || []) {
          const folder = { id: f.id, name: f.name, path: parent.path ? `${parent.path} / ${f.name}` : f.name, url: f.webViewLink };
          out.push(folder);
          next.push({ id: f.id, path: folder.path });
        }
        pageToken = res.data.nextPageToken;
      } while (pageToken && out.length < 300);
    }
    level = next;
  }
  return out;
};

/** Verifica que la carpeta exista y sea una carpeta accesible. */
const getFolder = async (session, folderId) => {
  const drive = driveOf(authed(session.credentials, session.refreshToken));
  const res = await drive.files.get({ supportsAllDrives: true, fileId: folderId, fields: 'id, name, mimeType, webViewLink' });
  if (res.data.mimeType !== FOLDER) return null;
  return { id: res.data.id, name: res.data.name, url: res.data.webViewLink };
};

const listFiles = async (session, folderId) => {
  const drive = driveOf(authed(session.credentials, session.refreshToken));
  const res = await drive.files.list({
    ...common,
    q: `'${folderId}' in parents and trashed = false and mimeType != '${FOLDER}'`,
    fields: 'files(id, name, mimeType, webViewLink, iconLink, modifiedTime)',
    orderBy: 'modifiedTime desc',
    pageSize: 50,
  });
  return (res.data.files || []).map((f) => ({ id: f.id, name: f.name, mimeType: f.mimeType, url: f.webViewLink, modifiedAt: f.modifiedTime }));
};

/** Crea un Documento, Hoja o Presentación de Google; el texto inicial se convierte desde HTML. */
const createFile = async (session, { name, kind, folderId, html }) => {
  const drive = driveOf(authed(session.credentials, session.refreshToken));
  const res = await drive.files.create({
    supportsAllDrives: true,
    requestBody: { name, mimeType: KINDS[kind], parents: folderId ? [folderId] : undefined },
    media: html && kind === 'document' ? { mimeType: 'text/html', body: html } : undefined,
    fields: 'id, name, mimeType, webViewLink',
  });
  return { id: res.data.id, name: res.data.name, mimeType: res.data.mimeType, url: res.data.webViewLink };
};

const questionOf = (q) => {
  const base = { required: Boolean(q.required) };
  switch (q.type) {
    case 'paragraph':
      return { ...base, textQuestion: { paragraph: true } };
    case 'choice':
    case 'checkbox':
    case 'dropdown':
      return {
        ...base,
        choiceQuestion: {
          type: { choice: 'RADIO', checkbox: 'CHECKBOX', dropdown: 'DROP_DOWN' }[q.type],
          options: q.options.map((value) => ({ value })),
        },
      };
    case 'scale':
      return { ...base, scaleQuestion: { low: 1, high: q.scaleMax || 5, lowLabel: q.lowLabel || undefined, highLabel: q.highLabel || undefined } };
    case 'date':
      return { ...base, dateQuestion: {} };
    default:
      return { ...base, textQuestion: { paragraph: false } };
  }
};
const itemOf = (q) => ({ title: q.title, description: q.description || undefined, questionItem: { question: questionOf(q) } });

/**
 * Crea o reemplaza el formulario en Google Forms y lo deja publicado y aceptando respuestas.
 * Si ya existía, borra sus preguntas y las vuelve a crear con el contenido del panel.
 */
const publishForm = async (session, form, { folderId } = {}) => {
  const auth = authed(session.credentials, session.refreshToken);
  const forms = formsOf(auth);
  let formId = form.googleFormId;
  if (!formId) {
    const created = await forms.forms.create({ requestBody: { info: { title: form.title, documentTitle: form.title } } });
    formId = created.data.formId;
    if (folderId) {
      const drive = driveOf(auth);
      const meta = await drive.files.get({ fileId: formId, fields: 'parents', supportsAllDrives: true });
      await drive.files.update({
        fileId: formId,
        addParents: folderId,
        removeParents: (meta.data.parents || []).join(','),
        supportsAllDrives: true,
      });
    }
  }
  const current = await forms.forms.get({ formId });
  const existing = (current.data.items || []).length;
  const requests = [
    { updateFormInfo: { info: { title: form.title, description: form.description || '' }, updateMask: 'title,description' } },
    ...Array.from({ length: existing }, () => ({ deleteItem: { location: { index: 0 } } })),
    ...form.questions.map((q, index) => ({ createItem: { item: itemOf(q), location: { index } } })),
  ];
  await forms.forms.batchUpdate({ formId, requestBody: { requests } });
  await forms.forms.setPublishSettings({
    formId,
    requestBody: { publishSettings: { publishState: { isPublished: true, isAcceptingResponses: true } } },
  });
  const final = await forms.forms.get({ formId });
  return {
    formId,
    responderUrl: final.data.responderUri,
    editUrl: `https://docs.google.com/forms/d/${formId}/edit`,
  };
};

const setAccepting = async (session, formId, accepting) => {
  const forms = formsOf(authed(session.credentials, session.refreshToken));
  await forms.forms.setPublishSettings({
    formId,
    requestBody: { publishSettings: { publishState: { isPublished: true, isAcceptingResponses: accepting } } },
  });
};

const countResponses = async (session, formId) => {
  const forms = formsOf(authed(session.credentials, session.refreshToken));
  let total = 0;
  let pageToken;
  do {
    const res = await forms.forms.responses.list({ formId, pageSize: 5000, pageToken });
    total += (res.data.responses || []).length;
    pageToken = res.data.nextPageToken;
  } while (pageToken);
  return total;
};

module.exports = {
  SCOPES,
  KINDS,
  authUrl,
  exchangeCode,
  revoke,
  listFolders,
  getFolder,
  listFiles,
  createFile,
  publishForm,
  setAccepting,
  countResponses,
};
