const { literal, Op } = require('sequelize');
const { News } = require('../../Models');
const { searchCondition } = require('../../Shared/pagination');

const list = ({ companyId, search, category, featured, from, to, order, limit, offset }) => {
  const where = { companyId };
  if (category) where.category = category;
  if (featured !== undefined) where.isFeatured = featured;
  if (from || to) where.publishedAt = { ...(from ? { [Op.gte]: from } : {}), ...(to ? { [Op.lt]: to } : {}) };
  const and = [];
  const s = searchCondition(search, ['News.titulo', 'News.resumen']);
  if (s) {
    // Búsqueda también en etiquetas
    and.push({
      [Op.or]: [
        s,
        literal(`EXISTS (SELECT 1 FROM unnest("News"."etiquetas") t WHERE unaccent(t) ILIKE unaccent(${News.sequelize.escape(`%${search}%`)}))`),
      ],
    });
  }
  if (and.length) where[Op.and] = and;
  return News.findAndCountAll({ where, order, limit, offset });
};

const findOne = (where, options = {}) => News.findOne({ where, ...options });
const findBySlug = (slug, companyId, options = {}) => News.findOne({ where: { slug, companyId }, ...options });
const create = (data, options) => News.create(data, options);
const update = (n, data, options) => n.update(data, options);
const destroy = (n, options) => n.destroy(options);
const count = (where) => News.count({ where });

module.exports = { list, findOne, findBySlug, create, update, destroy, count };
