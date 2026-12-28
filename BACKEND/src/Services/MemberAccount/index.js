const bcrypt = require('bcryptjs');
const config = require('../../Config');
const sequelize = require('../../Database/postgres/sequelize');
const AppError = require('../../Shared/errors/AppError');
const audit = require('../../Shared/audit');
const userRepository = require('../../Repositories/User');
const roleRepository = require('../../Repositories/Role');
const { hasPermission } = require('../../Shared/authorization');
const { PERMISSIONS } = require('../../Shared/permissions');

const MEMBER_ROLE_SLUG = 'miembro-ceis';

const splitName = (name) => {
  const parts = String(name).trim().split(/\s+/);
  // "Ana María Pérez Gómez" → nombres = las dos primeras palabras si hay cuatro o más
  const cut = parts.length >= 4 ? 2 : 1;
  return { firstName: parts.slice(0, cut).join(' '), lastName: parts.slice(cut).join(' ') };
};

/**
 * Cuenta de un integrante o representante del CEIS. Si ya existe una cuenta con ese correo, se le
 * agrega el rol Miembro CEIS y su clave no se toca. Si no, se crea con el código estudiantil como
 * contraseña inicial y queda marcada para cambiarla en el primer ingreso.
 * Una cuenta desactivada o eliminada solo se reactiva si quien edita la Junta puede gestionar usuarios
 * (users.update); si no, la cuenta no se toca ni se vincula y se devuelve `skipped: 'inactive'`.
 * Devuelve { userId, created, skipped? }.
 */
const ensureAccount = async ({ name, email, studentCode }, actor, transaction) => {
  const role = await roleRepository.findBySlug(MEMBER_ROLE_SLUG, actor.companyId, { transaction });
  if (!role) throw new AppError(500, 'Falta el rol Miembro CEIS: ejecuta los seeders.', 'MEMBER_ROLE_MISSING');

  // Todo dentro de la transacción: pedir otra conexión con una ya tomada agota el pool con varias altas a la vez
  const existing = await userRepository.findConflict({ email, companyId: actor.companyId, transaction });
  if (existing) {
    const user = await userRepository.findById(existing.id, { paranoid: false, transaction });
    if (user.deletedAt || !user.isActive) {
      if (!hasPermission(actor, PERMISSIONS.USERS_UPDATE)) {
        await audit.log({ actor, action: 'users.member_role_skipped', entity: 'users', entityId: user.id, metadata: { reason: 'inactive' }, transaction });
        return { userId: null, created: false, skipped: 'inactive' };
      }
      if (user.deletedAt) await user.restore({ transaction });
      if (!user.isActive) await userRepository.update(user, { isActive: true }, { transaction });
      await audit.log({ actor, action: 'users.reactivate_member', entity: 'users', entityId: user.id, transaction });
    }
    const current = await userRepository.activeRoleIds(user.id, { transaction });
    if (!current.includes(role.id)) {
      await userRepository.syncRoles(user.id, [...current, role.id], { actorId: actor.id, companyId: actor.companyId, transaction });
    }
    await audit.log({ actor, action: 'users.member_role', entity: 'users', entityId: user.id, transaction });
    return { userId: user.id, created: false };
  }

  const user = await userRepository.create(
    {
      username: await userRepository.uniqueUsername(email.split('@')[0], actor.companyId, { transaction }),
      email,
      passwordHash: await bcrypt.hash(studentCode, config.auth.bcryptRounds),
      mustChangePassword: true,
      ...splitName(name),
      studentCode,
      isActive: true,
      companyId: actor.companyId,
      createdBy: actor.id,
    },
    { transaction }
  );
  await userRepository.syncRoles(user.id, [role.id], { actorId: actor.id, companyId: actor.companyId, transaction });
  await audit.log({ actor, action: 'users.create_member_account', entity: 'users', entityId: user.id, transaction });
  return { userId: user.id, created: true };
};

/** Al crear o editar: con correo y código se asegura la cuenta. Sin código no se puede crear. */
const linkAccount = async (record, actor, transaction) => {
  if (!record.email) return { userId: record.userId ?? null, created: false };
  if (!record.studentCode && !record.userId) {
    throw AppError.validation({ studentCode: 'Escribe el código estudiantil: es la contraseña inicial de su cuenta.' });
  }
  if (record.userId) {
    const linked = await userRepository.findById(record.userId, { transaction });
    if (linked && linked.email.toLowerCase() === record.email.toLowerCase()) return { userId: linked.id, created: false };
  }
  return ensureAccount(record, actor, transaction);
};

/**
 * ¿Ocupa algún cargo (junta o representante) activo en un periodo que no ha terminado?
 * Se empareja por cuenta vinculada o por correo, como findMembership.
 */
const holdsPosition = async (user, transaction) => {
  const [rows] = await sequelize.query(
    `SELECT 1 FROM (
       SELECT periodo_id, usuario_id, email, activo FROM institucional.integrantes_mesa
       UNION ALL
       SELECT periodo_id, usuario_id, email, activo FROM institucional.representantes_semestre
     ) c
     JOIN institucional.periodos_mesa p ON p.id = c.periodo_id
     WHERE c.activo AND p.id_empresa = :companyId
       AND (c.usuario_id = :userId OR lower(c.email) = lower(:email))
       AND (p.vigente OR p.fecha_fin IS NULL OR p.fecha_fin >= CURRENT_DATE)
     LIMIT 1`,
    { replacements: { userId: user.id, email: user.email, companyId: user.companyId }, transaction }
  );
  return rows.length > 0;
};

/**
 * Tras quitar, desactivar o mover un cargo: si la persona ya no ocupa ninguno, pierde el rol Miembro CEIS.
 * `refs` son los { userId, email } de los registros que cambiaron (antes del cambio).
 */
const releaseMemberRole = async (refs, actor, transaction) => {
  const role = await roleRepository.findBySlug(MEMBER_ROLE_SLUG, actor.companyId, { transaction });
  if (!role) return;
  const seen = new Set();
  for (const { userId, email } of refs) {
    const user = userId
      ? await userRepository.findById(userId, { transaction })
      : email
        ? await userRepository.findByEmail(email, actor.companyId)
        : null;
    if (!user || seen.has(user.id)) continue;
    seen.add(user.id);
    if (!(await userRepository.activeRoleIds(user.id, { transaction })).includes(role.id)) continue;
    if (await holdsPosition(user, transaction)) continue;
    await userRepository.removeRole(user.id, role.id, { transaction });
    await audit.log({ actor, action: 'users.member_role_removed', entity: 'users', entityId: user.id, transaction });
  }
};

module.exports = { MEMBER_ROLE_SLUG, ensureAccount, linkAccount, splitName, releaseMemberRole, holdsPosition };
