const { z, idParam, entityId } = require('./common');

const ENTITIES = ['news', 'events', 'seedbeds'];
const entity = z.enum(ENTITIES, { errorMap: () => ({ message: 'Tipo de registro inválido' }) });

module.exports = {
  ENTITIES,
  byId: { params: idParam },
  open: { params: idParam, query: z.object({ download: z.enum(['1', 'true']).optional() }) },
  listAttachments: { query: z.object({ entity, entityId }) },
  uploadAttachment: { body: z.object({ entity, entityId }) },
};
