const { ContactMessage } = require('../../Models');
const { searchCondition } = require('../../Shared/pagination');

const list = ({ companyId, search, status, order, limit, offset }) => {
  const where = { companyId };
  if (status) where.status = status;
  const s = searchCondition(search, ['ContactMessage.nombre', 'ContactMessage.email', 'ContactMessage.asunto']);
  if (s) Object.assign(where, s);
  return ContactMessage.findAndCountAll({ where, order, limit, offset });
};

const findById = (id, companyId, options = {}) => ContactMessage.findOne({ where: { id, companyId }, ...options });
const create = (data, options) => ContactMessage.create(data, options);
const update = (m, data, options) => m.update(data, options);
const count = (where) => ContactMessage.count({ where });

module.exports = { list, findById, create, update, count };
