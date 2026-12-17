const config = require('../../Config');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const logger = require('../../Shared/logger');
const mail = require('../../Integrations/mail');
const { parseListParams, toPaginated, isFilterSet } = require('../../Shared/pagination');
const repository = require('../../Repositories/ContactMessage');
const { toContactMessageDto } = require('../../Mappers/content');

const SORTABLE = { createdAt: 'createdAt', name: 'name', status: 'status' };

/** Público: guarda el mensaje y notifica al buzón del consejo (si está configurado). */
const submit = async (payload) => {
  const message = await repository.create({ ...payload, companyId: config.companyId });
  if (config.mail.contactInbox) {
    mail
      .send({
        to: config.mail.contactInbox,
        replyTo: payload.email,
        subject: `[Contacto CEIS] ${payload.subject}`,
        text: `${payload.name} <${payload.email}> escribió:\n\n${payload.message}`,
      })
      .catch((error) => logger.error(`No se pudo notificar el contacto ${message.id}: ${error.message}`));
  }
  return { id: String(message.id), message: '¡Mensaje enviado al Consejo Estudiantil! Te responderemos a la brevedad.' };
};

const list = async (query, actor) => {
  const params = parseListParams(query, { sortable: SORTABLE, defaultSort: 'createdAt' });
  if (!query.sortBy) params.order = [['createdAt', 'DESC']];
  const result = await repository.list({
    companyId: actor.companyId,
    search: params.search,
    status: isFilterSet(query.status) ? query.status : undefined,
    ...params,
  });
  return toPaginated(result, params, toContactMessageDto);
};

const updateStatus = async (id, { status }, actor) => {
  const message = await repository.findById(id, actor.companyId);
  if (!message) throw AppError.notFound('El mensaje no existe.');
  await repository.update(message, { status });
  await audit.log({ actor, action: 'contact.update', entity: 'contact_messages', entityId: message.id, metadata: { status } });
  return toContactMessageDto(message);
};

module.exports = { submit, list, updateStatus };
