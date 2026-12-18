const config = require('../../Config');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const { parseListParams, searchCondition, toPaginated, isFilterSet } = require('../../Shared/pagination');
const { Form } = require('../../Models');
const google = require('../../Integrations/google');
const integration = require('../GoogleIntegration');

const SORTABLE = { title: 'title', status: 'status', responses: 'responses', updatedAt: 'updatedAt' };

const toFormDto = (f) => ({
  id: String(f.id),
  title: f.title,
  description: f.description,
  questions: f.questions,
  status: f.status,
  showOnSite: f.showOnSite,
  googleFormId: f.googleFormId || null,
  responderUrl: f.responderUrl || null,
  editUrl: f.editUrl || null,
  responses: f.responses,
  hasUnpublishedChanges: f.hasUnpublishedChanges,
  publishedAt: f.publishedAt || null,
  createdAt: f.createdAt,
  updatedAt: f.updatedAt,
});
const toPublicDto = (f) => ({ id: String(f.id), title: f.title, description: f.description, url: f.responderUrl });

const getOrFail = async (id, actor) => {
  const form = await Form.findOne({ where: { id, companyId: actor.companyId } });
  if (!form) throw AppError.notFound('El formulario no existe.');
  return form;
};

const list = async (query, actor) => {
  const params = parseListParams(query, { sortable: SORTABLE, defaultSort: 'updatedAt' });
  if (!query.sortBy) params.order = [['updatedAt', 'DESC']];
  const where = { companyId: actor.companyId };
  if (isFilterSet(query.status)) where.status = query.status;
  const s = searchCondition(params.search, ['Form.titulo', 'Form.descripcion']);
  if (s) Object.assign(where, s);
  const result = await Form.findAndCountAll({ where, order: params.order, limit: params.limit, offset: params.offset });
  return toPaginated(result, params, toFormDto);
};

const get = async (id, actor) => toFormDto(await getOrFail(id, actor));

/** Abiertos y marcados para el sitio: los ve cualquiera. */
const listPublic = async () => {
  const rows = await Form.findAll({
    where: { companyId: config.companyId, status: 'publicado', showOnSite: true },
    order: [['publishedAt', 'DESC']],
    limit: 12,
  });
  return rows.map(toPublicDto);
};

const create = async (payload, actor) => {
  const form = await Form.create({ ...payload, status: 'borrador', companyId: actor.companyId, createdBy: actor.id });
  await audit.log({ actor, action: 'forms.create', entity: 'forms', entityId: form.id, metadata: { title: form.title } });
  return toFormDto(form);
};

const update = async (id, payload, actor) => {
  const form = await getOrFail(id, actor);
  const contentChanged = ['title', 'description', 'questions'].some((k) => payload[k] !== undefined);
  await form.update({
    ...payload,
    // Lo publicado en Google no cambia hasta volver a publicar
    hasUnpublishedChanges: form.googleFormId && contentChanged ? true : form.hasUnpublishedChanges,
    updatedBy: actor.id,
  });
  await audit.log({ actor, action: 'forms.update', entity: 'forms', entityId: form.id });
  return toFormDto(form);
};

const remove = async (id, actor) => {
  const form = await getOrFail(id, actor);
  await form.destroy();
  // El formulario de Google (y sus respuestas) se conserva en la cuenta
  await audit.log({ actor, action: 'forms.delete', entity: 'forms', entityId: id, metadata: { title: form.title, googleFormId: form.googleFormId } });
};

const publish = async (id, actor) => {
  const form = await getOrFail(id, actor);
  if (!form.questions.length) throw AppError.validation({ questions: 'Agrega al menos una pregunta antes de publicar.' });
  const { row, session } = await integration.sessionOf(actor.companyId);
  const result = await integration.call(
    () => google.publishForm(session, toFormDto(form), { folderId: row.formsFolderId || row.rootFolderId || null }),
    'Google Forms no pudo publicar el formulario.'
  );
  await form.update({
    googleFormId: result.formId,
    responderUrl: result.responderUrl,
    editUrl: result.editUrl,
    status: 'publicado',
    hasUnpublishedChanges: false,
    publishedAt: form.publishedAt || new Date(),
    updatedBy: actor.id,
  });
  await audit.log({ actor, action: 'forms.publish', entity: 'forms', entityId: form.id, metadata: { googleFormId: result.formId } });
  return toFormDto(form);
};

const setOpen = async (id, open, actor) => {
  const form = await getOrFail(id, actor);
  if (!form.googleFormId) throw AppError.conflict('Publica el formulario antes de abrirlo o cerrarlo.', 'FORM_NOT_PUBLISHED');
  const { session } = await integration.sessionOf(actor.companyId);
  await integration.call(() => google.setAccepting(session, form.googleFormId, open), 'Google Forms no respondió.');
  await form.update({ status: open ? 'publicado' : 'cerrado', updatedBy: actor.id });
  await audit.log({ actor, action: open ? 'forms.reopen' : 'forms.close', entity: 'forms', entityId: form.id });
  return toFormDto(form);
};

const syncResponses = async (id, actor) => {
  const form = await getOrFail(id, actor);
  if (!form.googleFormId) throw AppError.conflict('El formulario todavía no está en Google Forms.', 'FORM_NOT_PUBLISHED');
  const { session } = await integration.sessionOf(actor.companyId);
  const total = await integration.call(() => google.countResponses(session, form.googleFormId), 'No se pudieron leer las respuestas.');
  await form.update({ responses: total });
  return toFormDto(form);
};

module.exports = { list, get, listPublic, create, update, remove, publish, close: (id, a) => setOpen(id, false, a), reopen: (id, a) => setOpen(id, true, a), syncResponses };
