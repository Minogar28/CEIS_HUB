const config = require('../../Config');
const { hasPermission } = require('../../Shared/authorization');
const { PERMISSIONS: P } = require('../../Shared/permissions');
const periodRepository = require('../../Repositories/BoardPeriod');
const { getOrFail } = require('./index');

/**
 * Regla común de integrantes y representantes.
 * Sin sesión o sin ceis_members.read: solo los ACTIVOS del periodo vigente.
 * Con permiso: cualquier periodo (por defecto el vigente) e inactivos si se piden.
 */
const listVisible = async (repository, { periodId, includeInactive } = {}, actor) => {
  const companyId = actor ? actor.companyId : config.companyId;
  const canManage = hasPermission(actor, P.CEIS_MEMBERS_READ);
  const period = canManage && periodId ? await getOrFail(periodId, companyId) : await periodRepository.findCurrent(companyId);
  if (!period) return [];
  return repository.findByPeriod(period.id, companyId, { onlyActive: !(canManage && includeInactive) });
};

module.exports = { listVisible };
