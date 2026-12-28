const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const config = require('../../Config');
const slugify = require('../../Shared/slugify');
const logger = require('../../Shared/logger');
const seedbeds = require('./data/semilleros.json');

/** Datos personales: el archivo no se versiona. Formato en `miembros-ceis.example.json`. */
const MEMBERS_FILE = path.join(__dirname, 'data', 'miembros-ceis.json');

const loadMembers = () => {
  if (fs.existsSync(MEMBERS_FILE)) return JSON.parse(fs.readFileSync(MEMBERS_FILE, 'utf-8'));
  logger.warn('No está data/miembros-ceis.json: se siembran los semilleros, pero no los miembros ni la junta');
  return [];
};

const DEFAULT_PERIOD = { name: 'Periodo 2026', startDate: '2026-01-01' };
/** Orden en el organigrama; los tres primeros son el comité ejecutivo. */
const POSITIONS = ['Presidente', 'Vicepresidente', 'Secretaria', 'Directora de Bienestar', 'Director de Logística'];
const EXECUTIVE = 3;

/** Semestre que cursa quien ingresó en `cohort` ("2025-1"), entre 1 y 12. */
const semesterOf = (cohort, today = new Date()) => {
  const [year, half] = cohort.split('-').map(Number);
  const currentHalf = today.getMonth() < 6 ? 1 : 2;
  return Math.min(12, Math.max(1, (today.getFullYear() - year) * 2 + (currentHalf - half) + 1));
};

/** Cuenta con el rol Miembro CEIS. La clave inicial es el código y debe cambiarse al entrar. */
const seedMember = async (member, run) => {
  const semester = semesterOf(member.cohort);
  const [existing] = await run('SELECT id FROM seguridad.usuarios WHERE lower(email) = :email AND COALESCE(id_empresa, 0) = :companyId', member);
  let userId = existing?.id;
  if (userId) {
    // La cuenta ya existía: se completan los datos que falten, sin tocar su clave
    await run(
      `UPDATE seguridad.usuarios SET codigo_estudiante = COALESCE(codigo_estudiante, :studentCode),
              semestre = COALESCE(semestre, :semester), jornada = COALESCE(jornada, :shift) WHERE id = :userId RETURNING id`,
      { ...member, semester, userId }
    );
  } else {
    const [created] = await run(
      `INSERT INTO seguridad.usuarios (nombre_usuario, email, password_hash, debe_cambiar_clave, activo, nombres, apellidos,
              codigo_estudiante, semestre, jornada, id_empresa, fecha_creacion, fecha_actualizacion)
       SELECT CASE WHEN EXISTS (SELECT 1 FROM seguridad.usuarios WHERE lower(nombre_usuario) = :username AND COALESCE(id_empresa, 0) = :companyId)
                   THEN :username || '.' || :studentCode ELSE :username END,
              :email, :hash, true, true, :firstName, :lastName, :studentCode, :semester, :shift, :companyId, now(), now()
       RETURNING id`,
      { ...member, semester, username: member.email.split('@')[0], hash: await bcrypt.hash(member.studentCode, config.auth.bcryptRounds) }
    );
    userId = created.id;
  }
  await run(
    `INSERT INTO seguridad.usuario_rol (usuario_id, rol_id, id_empresa, estado_activo, fecha_asignacion, fecha_creacion, fecha_actualizacion)
     SELECT :userId, r.id, :companyId, true, now(), now(), now()
       FROM seguridad.roles r WHERE r.slug = 'miembro-ceis' AND COALESCE(r.id_empresa, 0) = :companyId
     ON CONFLICT (usuario_id, rol_id) DO UPDATE SET estado_activo = true RETURNING id`,
    { userId }
  );
  return { ...member, semester, userId };
};

/** Cargos de la junta en el periodo vigente (lo crea si no hay ninguno). */
const seedBoard = async (accounts, run) => {
  if (!accounts.some((a) => a.position)) return;
  let [period] = await run('SELECT id FROM institucional.periodos_mesa WHERE vigente AND COALESCE(id_empresa, 0) = :companyId');
  if (!period) {
    [period] = await run(
      `INSERT INTO institucional.periodos_mesa (nombre, fecha_inicio, vigente, id_empresa, fecha_creacion)
       VALUES (:name, :startDate, true, :companyId, now()) RETURNING id`,
      DEFAULT_PERIOD
    );
  }
  for (const account of accounts.filter((a) => a.position)) {
    const index = POSITIONS.indexOf(account.position);
    await run(
      `INSERT INTO institucional.integrantes_mesa (nombre, cargo, semestre, email, codigo_estudiante, usuario_id, es_ejecutivo, orden, periodo_id, id_empresa, fecha_creacion)
       SELECT :name, :position, :semester, :email, :studentCode, :userId, :isExecutive, :order, :periodId, :companyId, now()
        WHERE NOT EXISTS (SELECT 1 FROM institucional.integrantes_mesa WHERE periodo_id = :periodId AND lower(email) = :email)
       RETURNING id`,
      { ...account, name: `${account.firstName} ${account.lastName}`, periodId: period.id, isExecutive: index < EXECUTIVE, order: index + 1 }
    );
  }
};

/**
 * Semilleros del programa. Lo que no se conoce (línea, líder, horario, contacto, fundación) queda
 * vacío para completarlo en el panel; la ficha pública no muestra esos campos.
 */
const seedSeedbeds = async (run) => {
  for (const { acronym, name, teachers } of seedbeds) {
    await run(
      `INSERT INTO semilleros.semilleros (nombre, sigla, slug, docentes, linea_investigacion, descripcion, lider_nombre, lider_codigo,
              lider_email, email_contacto, estado, id_empresa, fecha_creacion, fecha_actualizacion)
       SELECT :name, :acronym, :slug, ARRAY[:teachers]::text[], '', :description, '', '', '', '', 'activo', :companyId, now(), now()
        WHERE NOT EXISTS (SELECT 1 FROM semilleros.semilleros WHERE slug = :slug AND COALESCE(id_empresa, 0) = :companyId)
       RETURNING id`,
      { acronym, name, teachers, slug: slugify(acronym), description: `Semillero de investigación a cargo de ${teachers.join(' y ')}.` }
    );
  }
};

/** Todo o nada y sin duplicar: lo que ya existe no se pisa. */
const seed = async (sequelize, transaction, members = loadMembers()) => {
  const run = async (sql, replacements = {}) => {
    const [rows] = await sequelize.query(sql, { replacements: { companyId: config.companyId, ...replacements }, transaction });
    return rows;
  };
  const accounts = [];
  for (const member of members) accounts.push(await seedMember(member, run));
  await seedBoard(accounts, run);
  await seedSeedbeds(run);
};

module.exports = {
  seed,
  semesterOf,
  up: async ({ sequelize }) => {
    // Las BD de pruebas (Jest y E2E) usan sus propios datos; este seeder se prueba aparte
    if (config.isTest) return;
    await sequelize.transaction((transaction) => seed(sequelize, transaction));
  },
};
