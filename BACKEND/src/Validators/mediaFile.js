const { z, entityId } = require('./common');

const ENTITIES = ['news', 'events', 'seedbeds'];
const entity = z.enum(ENTITIES, { error: 'Tipo de registro inválido' });
const fileParam = z.object({ id: z.uuid('Identificador inválido') });

module.exports = {
  ENTITIES,
  byId: { params: fileParam },
  open: { params: fileParam, query: z.object({ download: z.enum(['1', 'true']).optional() }) },
  listAttachments: { query: z.object({ entity, entityId }) },
  uploadAttachment: { body: z.object({ entity, entityId }) },
};
