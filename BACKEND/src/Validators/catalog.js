const { z } = require('./common');
const { TYPES } = require('../Services/Catalog');

const typeParam = z.object({ type: z.enum(TYPES, { error: 'Catálogo inválido' }) });
const byId = typeParam.extend({ id: z.coerce.number().int().positive({ message: 'Identificador inválido' }) });

const name = z.string().trim().min(2, 'Escribe al menos 2 caracteres').max(80, 'Máximo 80 caracteres');
const color = z.union([z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Usa un color como #3b82f6'), z.literal(''), z.null()]).optional();

module.exports = {
  list: { params: typeParam },
  create: { params: typeParam, body: z.object({ name, color }).strict() },
  update: {
    params: byId,
    body: z.object({ name: name.optional(), color, order: z.number().int().min(0).max(10000).optional() }).strict(),
  },
  remove: { params: byId },
};
