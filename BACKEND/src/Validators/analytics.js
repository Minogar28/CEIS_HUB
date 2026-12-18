const { z, isoDate } = require('./common');
const { MODULES } = require('../Services/Analytics');

module.exports = {
  recordView: {
    body: z.object({
      module: z.enum(MODULES, { error: 'Módulo inválido' }),
      session: z.string().regex(/^[\w-]{16,64}$/, 'Sesión inválida'),
    }),
  },
  summary: { query: z.object({ from: isoDate.optional(), to: isoDate.optional() }) },
};
