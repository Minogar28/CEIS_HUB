const { z, idParam, listQuery } = require('./common');

const fields = {
  name: z.string().trim().min(3, 'El nombre debe tener al menos 3 caracteres').max(80),
  description: z.string().trim().max(500).default(''),
  permissions: z.array(z.string().max(100)).max(200),
};

module.exports = {
  list: { query: listQuery },
  create: { body: z.object(fields) },
  update: {
    params: idParam,
    body: z.object({ name: fields.name, description: z.string().trim().max(500), permissions: fields.permissions }).partial(),
  },
  byId: { params: idParam },
};
