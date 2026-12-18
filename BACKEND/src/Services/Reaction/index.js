const config = require('../../Config');
const AppError = require('../../Shared/errors/AppError');
const repository = require('../../Repositories/Reaction');

/** Cada tipo valida con su propio service que el contenido exista y sea visible. Se cargan al usarse: evita ciclos. */
const LOADERS = {
  news: () => require('../News').get,
  events: () => require('../Event').get,
  seedbeds: () => require('../Seedbed').get,
};
/** Solo se califica lo que ya se vivió: los eventos finalizados. */
const RATEABLE = { events: (event) => event.status === 'finished' };

const companyOf = (actor) => (actor ? actor.companyId : config.companyId);

const toSummary = (id, row) => ({
  id: String(id),
  likes: row ? Number(row.likes) : 0,
  liked: row ? Boolean(row.liked) : false,
  rating: {
    average: row && row.average !== null ? Math.round(Number(row.average) * 10) / 10 : null,
    count: row ? Number(row.ratings) : 0,
    mine: row && row.mine !== null ? Number(row.mine) : null,
  },
});

const summaries = async (type, ids, actor) => {
  const unique = [...new Set(ids)];
  const rows = await repository.summaries({ type, ids: unique, companyId: companyOf(actor), userId: actor ? actor.id : null });
  const byId = new Map(rows.map((r) => [Number(r.id), r]));
  return unique.map((id) => toSummary(id, byId.get(id)));
};

const load = async (type, id, actor) => {
  try {
    return await LOADERS[type]()(id, actor);
  } catch (error) {
    if (error.status === 404) throw AppError.notFound('El contenido no existe.');
    throw error;
  }
};

const like = async (type, id, liked, actor) => {
  await load(type, id, actor);
  await repository.save({ type, entityId: id, userId: actor.id, companyId: actor.companyId, liked });
  return (await summaries(type, [id], actor))[0];
};

const rate = async (type, id, value, actor) => {
  const item = await load(type, id, actor);
  if (!RATEABLE[type] || !RATEABLE[type](item)) {
    throw AppError.conflict('Este contenido todavía no se puede calificar.', 'RATING_NOT_AVAILABLE');
  }
  await repository.save({ type, entityId: id, userId: actor.id, companyId: actor.companyId, rating: value || null, setRating: true });
  return (await summaries(type, [id], actor))[0];
};

module.exports = { summaries, like, rate, TYPES: Object.keys(LOADERS) };
