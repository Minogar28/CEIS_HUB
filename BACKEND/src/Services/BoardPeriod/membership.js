const { BoardMember, BoardPeriod, SemesterRepresentative } = require('../../Models');
const { literal, Op } = require('sequelize');

const SHIFT = { day: 'diurna', night: 'nocturna' };

const byEmail = (Model, email, periodId) =>
  Model.findOne({
    where: {
      periodId,
      isActive: true,
      [Op.and]: [literal(`lower("${Model.name}"."email") = ${Model.sequelize.escape(email.toLowerCase())}`)],
    },
    order: [['id', 'ASC']],
  });

/**
 * Cargo de una cuenta en el periodo vigente, emparejado por correo, o null.
 * Es lo que da derecho a la credencial del CEIS: sale de la junta publicada, no del usuario.
 */
const findMembership = async ({ email, companyId }) => {
  const period = await BoardPeriod.findOne({ where: { companyId, isCurrent: true } });
  if (!period) return null;
  const base = { period: { name: period.name, startDate: period.startDate, endDate: period.endDate || null } };

  const member = await byEmail(BoardMember, email, period.id);
  if (member) return { kind: 'board', title: member.role, photo: member.avatarUrl || undefined, ...base };

  const rep = await byEmail(SemesterRepresentative, email, period.id);
  if (!rep) return null;
  return {
    kind: 'representative',
    title: `Representante de ${rep.semester}° semestre, jornada ${SHIFT[rep.shift]}`,
    photo: rep.photoUrl || undefined,
    ...base,
  };
};

module.exports = { findMembership };
