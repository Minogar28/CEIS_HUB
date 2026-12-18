const { z, listQuery, isoDate } = require('./common');

module.exports = {
  list: { query: listQuery.extend({ entity: z.string().trim().max(80).optional(), from: isoDate.optional(), to: isoDate.optional() }) },
};
