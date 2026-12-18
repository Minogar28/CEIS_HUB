const { z, idParam, listQuery } = require('./common');

const CHOICE = ['choice', 'checkbox', 'dropdown'];

const question = z
  .object({
    id: z.string().trim().min(1).max(60),
    title: z.string().trim().min(1, 'Escribe la pregunta').max(300, 'La pregunta es demasiado larga'),
    description: z.string().trim().max(500).default(''),
    type: z.enum(['short', 'paragraph', 'choice', 'checkbox', 'dropdown', 'scale', 'date'], { error: 'Tipo de pregunta inválido' }),
    required: z.boolean().default(false),
    options: z.array(z.string().trim().min(1, 'La opción no puede estar vacía').max(200)).max(50).default([]),
    scaleMax: z.number().int().min(2).max(10).optional(),
    lowLabel: z.string().trim().max(60).optional(),
    highLabel: z.string().trim().max(60).optional(),
  })
  .superRefine((q, ctx) => {
    if (CHOICE.includes(q.type) && q.options.length < 2) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'Agrega al menos dos opciones' });
    }
    if (CHOICE.includes(q.type) && new Set(q.options.map((o) => o.toLowerCase())).size !== q.options.length) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'Las opciones no se pueden repetir' });
    }
  });

const fields = {
  title: z.string().trim().min(3, 'El título es obligatorio').max(200, 'El título es demasiado largo'),
  description: z.string().trim().max(2000, 'La descripción es demasiado larga').default(''),
  questions: z.array(question).max(60, 'Máximo 60 preguntas').default([]),
  showOnSite: z.boolean().default(false),
};

const list = { query: listQuery.extend({ status: z.enum(['all', 'borrador', 'publicado', 'cerrado']).optional() }) };
const byId = { params: idParam };
const create = { body: z.object(fields) };
const update = {
  params: idParam,
  body: z
    .object({
      title: fields.title.optional(),
      description: z.string().trim().max(2000).optional(),
      questions: z.array(question).max(60).optional(),
      showOnSite: z.boolean().optional(),
    })
    .refine((b) => Object.keys(b).length > 0, 'Nada que actualizar'),
};

module.exports = { list, byId, create, update };
