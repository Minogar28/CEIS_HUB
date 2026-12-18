const { hasPermission, hasAnyPermission } = require('../../Shared/authorization');
const { PERMISSIONS: P } = require('../../Shared/permissions');
const seedbedRepository = require('../../Repositories/Seedbed');
const applicationRepository = require('../../Repositories/SeedbedApplication');
const userRepository = require('../../Repositories/User');
const documentRepository = require('../../Repositories/Document');
const newsRepository = require('../../Repositories/News');
const eventRepository = require('../../Repositories/Event');
const boardRepository = require('../../Repositories/BoardMember');
const contactRepository = require('../../Repositories/ContactMessage');
const periodRepository = require('../../Repositories/BoardPeriod');
const representativeRepository = require('../../Repositories/SemesterRepresentative');
const curriculumRepository = require('../../Repositories/Curriculum');
const { Role } = require('../../Models');
const policy = require('../Seedbed/policy');

/**
 * Contadores del panel en UNA petición. Solo se calculan (y devuelven) los que el
 * usuario puede ver; el tutor recibe las postulaciones pendientes de SU semillero.
 */
const stats = async (actor) => {
  const companyId = actor.companyId;
  const tasks = {};

  if (hasPermission(actor, P.SEEDBEDS_READ)) tasks.seedbeds = seedbedRepository.count({ companyId });
  if (hasAnyPermission(actor, [P.SEEDBEDS_MANAGE_APPLICATIONS, P.SEEDBEDS_MANAGE_OWN])) {
    const where = { companyId, status: 'pendiente' };
    if (!policy.hasGlobalApplicationsAccess(actor)) where.seedbedId = actor.tutoredSeedbedId ?? -1;
    tasks.applications = applicationRepository.count(where);
  }
  if (hasPermission(actor, P.USERS_READ)) tasks.users = userRepository.count({ companyId });
  if (hasPermission(actor, P.ROLES_READ)) tasks.roles = Role.count({ where: { companyId } });
  if (hasPermission(actor, P.DOCUMENTS_READ)) tasks.documents = documentRepository.count({ companyId, kind: 'file' });
  if (hasPermission(actor, P.NEWS_READ)) tasks.news = newsRepository.count({ companyId });
  if (hasPermission(actor, P.EVENTS_READ)) tasks.events = eventRepository.count({ companyId, status: 'open' });
  if (hasPermission(actor, P.CEIS_MEMBERS_READ)) {
    tasks.boardMembers = boardRepository.countCurrent(companyId);
    tasks.boardPeriods = periodRepository.count(companyId);
    tasks.representatives = representativeRepository.countCurrent(companyId);
  }
  if (hasAnyPermission(actor, [P.CURRICULA_CREATE, P.CURRICULA_UPDATE, P.CURRICULA_DELETE])) {
    tasks.curricula = curriculumRepository.count(companyId);
  }
  if (hasPermission(actor, P.CONTACT_READ)) tasks.contactMessages = contactRepository.count({ companyId, status: 'nuevo' });

  const keys = Object.keys(tasks);
  const values = await Promise.all(Object.values(tasks));
  return Object.fromEntries(keys.map((k, i) => [k, values[i]]));
};

module.exports = { stats };
