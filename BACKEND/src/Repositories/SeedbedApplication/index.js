const { SeedbedApplication, Seedbed } = require('../../Models');
const { searchCondition } = require('../../Shared/pagination');

const WITH_SEEDBED = { model: Seedbed, as: 'seedbed', attributes: ['id', 'name'] };

/**
 * `restrictToSeedbedId` aplica en SQL el filtro de propiedad del tutor: nunca se
 * confía en que el cliente pida solo su semillero.
 */
const list = ({ companyId, search, seedbedId, status, restrictToSeedbedId, order, limit, offset }) => {
  const where = { companyId };
  if (seedbedId) where.seedbedId = seedbedId;
  if (status) where.status = status;
  if (restrictToSeedbedId !== undefined) {
    // Sin semillero propio, o pidiendo uno ajeno → conjunto vacío
    const mismatch = seedbedId && Number(seedbedId) !== Number(restrictToSeedbedId);
    where.seedbedId = restrictToSeedbedId === null || mismatch ? -1 : restrictToSeedbedId;
  }
  const searchWhere = searchCondition(search, [
    'SeedbedApplication.nombre_postulante',
    'SeedbedApplication.email_postulante',
    'SeedbedApplication.codigo_estudiante',
  ]);
  if (searchWhere) Object.assign(where, searchWhere);
  return SeedbedApplication.findAndCountAll({ where, include: [WITH_SEEDBED], order, limit, offset });
};

const findById = (id, companyId, options = {}) =>
  SeedbedApplication.findOne({ where: { id, companyId }, include: [WITH_SEEDBED], ...options });

const findPending = (seedbedId, studentCode, options = {}) =>
  SeedbedApplication.findOne({ where: { seedbedId, studentCode, status: 'pendiente' }, ...options });

const create = (data, options) => SeedbedApplication.create(data, options);
const update = (application, data, options) => application.update(data, options);
const count = (where) => SeedbedApplication.count({ where });

module.exports = { list, findById, findPending, create, update, count };
