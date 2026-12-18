const { z } = require('./common');

const type = z.enum(['news', 'events', 'seedbeds'], { error: 'Tipo de contenido inválido' });
const entity = z.object({ type, id: z.coerce.number().int().positive({ message: 'Identificador inválido' }) });

const list = {
  params: z.object({ type }),
  query: z.object({
    ids: z
      .string()
      .trim()
      .regex(/^\d+(,\d+)*$/, 'Lista de identificadores inválida')
      .transform((s) => s.split(',').map(Number))
      .refine((ids) => ids.length <= 100, 'Máximo 100 identificadores'),
  }),
};

const like = { params: entity, body: z.object({ liked: z.boolean({ error: 'Indica si te gusta' }) }) };
/** 0 quita la calificación. */
const rate = { params: entity, body: z.object({ value: z.number({ error: 'Elige de 0 a 5 estrellas' }).int().min(0).max(5) }) };

module.exports = { list, like, rate };
