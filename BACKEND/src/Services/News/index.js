const config = require('../../Config');
const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const catalogs = require('../Catalog');
const reactions = require('../../Repositories/Reaction');
const media = require('../MediaFile');
const { uniqueSlug } = require('../../Shared/slugify');
const { addDays, startOfDay } = require('../../Shared/calendarDate');
const { parseListParams, toPaginated, isFilterSet } = require('../../Shared/pagination');
const repository = require('../../Repositories/News');
const { toNewsDto } = require('../../Mappers/content');

const SORTABLE = { publishedAt: 'publishedAt', title: 'title', category: 'category' };

/** ~200 palabras por minuto. */
const readTimeOf = (content = '') => `${Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 200))} min`;

const toAttributes = ({ author, ...rest }) => {
  const attrs = { ...rest };
  if (author) {
    attrs.authorName = author.name;
    attrs.authorRole = author.role || '';
    attrs.authorAvatarUrl = author.avatar || null;
  }
  if (rest.content !== undefined) attrs.readTime = readTimeOf(rest.content);
  return attrs;
};

const companyOf = (actor) => (actor ? actor.companyId : config.companyId);

const getOrFail = async (id, actor, options) => {
  const news = await repository.findOne({ id, companyId: actor.companyId }, options);
  if (!news) throw AppError.notFound('La noticia no existe.');
  return news;
};

const list = async (query, actor) => {
  const params = parseListParams(query, { sortable: SORTABLE, defaultSort: 'publishedAt' });
  if (!query.sortBy) params.order = [['isFeatured', 'DESC'], ['publishedAt', 'DESC']];
  const result = await repository.list({
    companyId: companyOf(actor),
    search: params.search,
    category: isFilterSet(query.category) ? query.category : undefined,
    featured: query.featured === undefined ? undefined : query.featured,
    from: query.from && startOfDay(query.from),
    to: query.to && startOfDay(addDays(query.to, 1)),
    order: params.order,
    limit: params.limit,
    offset: params.offset,
  });
  return toPaginated(result, params, toNewsDto);
};

const get = async (idOrSlug, actor) => {
  const key = /^\d+$/.test(String(idOrSlug)) ? { id: Number(idOrSlug) } : { slug: String(idOrSlug) };
  const news = await repository.findOne({ ...key, companyId: companyOf(actor) });
  if (!news) throw AppError.notFound('La noticia no existe.');
  return toNewsDto(news);
};

const create = async (payload, actor) =>
  sequelize.transaction(async (transaction) => {
    payload = { ...payload, category: await catalogs.assertValue('news_categories', payload.category, actor.companyId, 'category', transaction) };
    const slug = await uniqueSlug(payload.title, async (s) => Boolean(await repository.findBySlug(s, actor.companyId, { transaction })));
    const news = await repository.create(
      { ...toAttributes(payload), slug, companyId: actor.companyId, createdBy: actor.id },
      { transaction }
    );
    await audit.log({ actor, action: 'news.create', entity: 'news', entityId: news.id, transaction });
    return toNewsDto(news);
  });

const update = async (id, payload, actor) =>
  sequelize.transaction(async (transaction) => {
    const news = await getOrFail(id, actor, { transaction });
    if (payload.category !== undefined) {
      payload = { ...payload, category: await catalogs.assertValue('news_categories', payload.category, actor.companyId, 'category', transaction) };
    }
    const previous = [news.imageUrl, news.authorAvatarUrl];
    await repository.update(news, { ...toAttributes(payload), updatedBy: actor.id }, { transaction });
    await media.releaseImages(previous, [news.imageUrl, news.authorAvatarUrl], transaction);
    await audit.log({ actor, action: 'news.update', entity: 'news', entityId: news.id, transaction });
    return toNewsDto(news);
  });

const remove = async (id, actor) =>
  sequelize.transaction(async (transaction) => {
    const news = await getOrFail(id, actor, { transaction });
    await repository.destroy(news, { transaction });
    await media.releaseImages([news.imageUrl, news.authorAvatarUrl], [], transaction);
    await media.removeAttachmentsOf('news', news.id, transaction);
    await reactions.removeFor('news', news.id, { transaction });
    await audit.log({ actor, action: 'news.delete', entity: 'news', entityId: news.id, metadata: { title: news.title }, transaction });
  });

module.exports = { list, get, create, update, remove, readTimeOf };
