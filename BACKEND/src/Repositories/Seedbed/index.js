const { Op } = require('sequelize');
const { Seedbed, SeedbedTutor, SeedbedMember, SeedbedProject, User } = require('../../Models');
const { searchCondition } = require('../../Shared/pagination');

const DETAIL_INCLUDE = [
  {
    model: SeedbedTutor,
    as: 'tutors',
    include: [{ model: User, as: 'user', attributes: ['id', 'firstName', 'lastName', 'username', 'email'] }],
  },
  { model: SeedbedMember, as: 'members' },
  { model: SeedbedProject, as: 'projects' },
];

const DETAIL_ORDER = [
  [{ model: SeedbedMember, as: 'members' }, 'joinedAt', 'ASC'],
  [{ model: SeedbedProject, as: 'projects' }, 'year', 'DESC'],
];

const list = async ({ companyId, search, researchLine, status, order, limit, offset }) => {
  const where = { companyId };
  if (researchLine) where.researchLine = researchLine;
  if (status) where.status = status;
  const searchWhere = searchCondition(search, ['Seedbed.nombre', 'Seedbed.sigla', 'Seedbed.descripcion']);
  if (searchWhere) Object.assign(where, searchWhere);

  const { rows, count } = await Seedbed.findAndCountAll({ where, order, limit, offset, attributes: ['id'] });
  if (!rows.length) return { rows, count };
  const full = await Seedbed.findAll({
    where: { id: rows.map((r) => r.id) },
    include: DETAIL_INCLUDE,
    order: [...order, ...DETAIL_ORDER],
  });
  return { rows: full, count };
};

const findDetail = (where, options = {}) =>
  Seedbed.findOne({ where, include: DETAIL_INCLUDE, order: DETAIL_ORDER, ...options });

const findById = (id, companyId, options = {}) => Seedbed.findOne({ where: { id, companyId }, ...options });

/** Bloquea la fila del semillero (cupos y aprobaciones concurrentes). */
const lockById = (id, transaction) => Seedbed.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });

const findBySlug = (slug, companyId, options = {}) => Seedbed.findOne({ where: { slug, companyId }, ...options });

const create = (data, options) => Seedbed.create(data, options);
const update = (seedbed, data, options) => seedbed.update(data, options);
const destroy = (seedbed, options) => seedbed.destroy(options);

/** Tutorías existentes de esos usuarios en OTRO semillero. */
const findTutorshipsElsewhere = (userIds, seedbedId, options = {}) =>
  SeedbedTutor.findAll({
    where: { userId: { [Op.in]: userIds }, ...(seedbedId ? { seedbedId: { [Op.ne]: seedbedId } } : {}) },
    ...options,
  });

/** Reemplaza la lista de tutores (con su departamento). */
const replaceTutors = async (seedbedId, tutors, { transaction }) => {
  await SeedbedTutor.destroy({ where: { seedbedId }, transaction });
  if (tutors.length) {
    await SeedbedTutor.bulkCreate(tutors.map((t) => ({ ...t, seedbedId })), { transaction });
  }
};

const countMembers = (seedbedId, options = {}) => SeedbedMember.count({ where: { seedbedId }, ...options });
const findMember = (seedbedId, studentCode, options = {}) => SeedbedMember.findOne({ where: { seedbedId, studentCode }, ...options });
const findMemberById = (seedbedId, id, options = {}) => SeedbedMember.findOne({ where: { seedbedId, id }, ...options });
const createMember = (data, options) => SeedbedMember.create(data, options);
const destroyMember = (member, options) => member.destroy(options);

const findProject = (seedbedId, id, options = {}) => SeedbedProject.findOne({ where: { seedbedId, id }, ...options });
const createProject = (data, options) => SeedbedProject.create(data, options);
const updateProject = (project, data, options) => project.update(data, options);
const destroyProject = (project, options) => project.destroy(options);

const count = (where) => Seedbed.count({ where });

module.exports = {
  list,
  findDetail,
  findById,
  lockById,
  findBySlug,
  create,
  update,
  destroy,
  findTutorshipsElsewhere,
  replaceTutors,
  countMembers,
  findMember,
  findMemberById,
  createMember,
  destroyMember,
  findProject,
  createProject,
  updateProject,
  destroyProject,
  count,
};
