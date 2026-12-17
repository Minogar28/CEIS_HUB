const { AuditLog } = require('../Models');
const logger = require('./logger');

/**
 * Registra una operación de escritura en auditoria.registros.
 * Dentro de una transacción, el registro se confirma o revierte con ella.
 * Un fallo de auditoría fuera de transacción no rompe la operación principal.
 */
const log = async ({ actor, action, entity, entityId, metadata = {}, ip, transaction }) => {
  try {
    await AuditLog.create(
      {
        userId: actor ? actor.id : null,
        companyId: actor ? actor.companyId : null,
        action,
        entity,
        entityId: entityId !== undefined && entityId !== null ? String(entityId) : null,
        metadata,
        ip: ip || null,
      },
      { transaction }
    );
  } catch (error) {
    if (transaction) throw error;
    logger.error(`No se pudo registrar auditoría ${action}: ${error.message}`);
  }
};

module.exports = { log };
