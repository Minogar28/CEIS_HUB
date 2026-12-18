/**
 * Datos de demostración (los mismos que usaba la capa mock del frontend).
 * Idempotente: no duplica lo que ya existe (por correo, sigla, slug o título).
 *
 *   DEMO_USERS_PASSWORD=Demo1234 npm run db:seed:demo
 *
 * Sin DEMO_USERS_PASSWORD no se crean cuentas demo y los semilleros quedan sin tutores.
 * NUNCA ejecutar en producción.
 */
const bcrypt = require('bcryptjs');
const config = require('../src/Config');
const sequelize = require('../src/Database/postgres/sequelize');
const { User, Role, Permission, RolePermission, UserRole, Seedbed, SeedbedMember, SeedbedProject, SeedbedApplication, BoardMember, BoardPeriod, News, Event } = require('../src/Models');
const seedbedService = require('../src/Services/Seedbed');
const boardService = require('../src/Services/BoardMember');
const periodService = require('../src/Services/BoardPeriod');
const representativeService = require('../src/Services/SemesterRepresentative');
const newsService = require('../src/Services/News');
const eventService = require('../src/Services/Event');
const { Curriculum, CurriculumSubject } = require('../src/Models');
const userRepository = require('../src/Repositories/User');
const data = require('./demo-data.json');
const { seedCatalogs } = require('./seed-catalogs');

const actor = { id: null, companyId: config.companyId, isSuperadmin: true, permissions: new Set() };
const log = (msg) => console.log(`[demo] ${msg}`);  

const ensureEditorRole = async () => {
  let role = await Role.findOne({ where: { slug: 'editor', companyId: config.companyId } });
  if (!role) {
    role = await Role.create({ name: 'Editor de contenidos', slug: 'editor', description: 'Publica noticias y eventos', companyId: config.companyId });
    const perms = await Permission.findAll({ where: { key: ['news.read', 'news.create', 'news.update', 'events.read', 'events.create', 'events.update'] } });
    await RolePermission.bulkCreate(perms.map((p) => ({ roleId: role.id, permissionId: p.id, companyId: config.companyId })));
    log('rol editor creado');
  }
};

const seedUsers = async () => {
  const userIds = {};
  const password = process.env.DEMO_USERS_PASSWORD;
  for (const u of data.users) {
    let user = await User.findOne({ where: { email: u.email, companyId: config.companyId } });
    if (!user && password) {
      user = await User.create({
        username: await userRepository.uniqueUsername(u.email.split('@')[0], config.companyId),
        email: u.email,
        passwordHash: await bcrypt.hash(password, config.auth.bcryptRounds),
        firstName: u.firstName,
        lastName: u.lastName,
        studentCode: u.studentCode || null,
        semester: u.semester || null,
        isActive: u.status !== 'inactive',
        companyId: config.companyId,
      });
      const roles = await Role.findAll({ where: { slug: u.roles, companyId: config.companyId } });
      await UserRole.bulkCreate(roles.map((r) => ({ userId: user.id, roleId: r.id, companyId: config.companyId })));
      log(`usuario ${u.email}`);
    }
    if (user) userIds[u.key] = user.id;
  }
  if (!password) log('DEMO_USERS_PASSWORD vacío: no se crean cuentas demo');
  return userIds;
};

const seedSeedbeds = async (userIds) => {
  for (const s of data.seedbeds) {
    if (await Seedbed.findOne({ where: { acronym: s.acronym, companyId: config.companyId } })) continue;
    const tutors = s.tutors.filter((t) => userIds[t.userKey]);
    const created = await seedbedService.create(
      {
        ...s,
        tutorUserIds: tutors.map((t) => userIds[t.userKey]),
        tutorDepartments: Object.fromEntries(tutors.map((t) => [String(userIds[t.userKey]), t.department])),
      },
      actor
    );
    await SeedbedMember.bulkCreate(s.members.map((m) => ({ ...m, seedbedId: Number(created.id) })));
    await SeedbedProject.bulkCreate(s.projects.map((p) => ({ ...p, seedbedId: Number(created.id) })));
    log(`semillero ${s.acronym}`);
  }
};

const seedApplications = async () => {
  for (const { seedbedAcronym, ...a } of data.applications || []) {
    const seedbed = await Seedbed.findOne({ where: { acronym: seedbedAcronym, companyId: config.companyId } });
    if (!seedbed) continue;
    if (await SeedbedApplication.findOne({ where: { seedbedId: seedbed.id, studentCode: a.studentCode } })) continue;
    await SeedbedApplication.create({ ...a, seedbedId: seedbed.id, companyId: config.companyId });
    log(`postulación ${a.applicantName} → ${seedbedAcronym}`);
  }
};

const run = async () => {
  if (config.isProduction) throw new Error('seed-demo no se ejecuta en producción');
  await seedCatalogs(sequelize, config.companyId);
  await ensureEditorRole();
  const userIds = await seedUsers();
  await seedSeedbeds(userIds);
  await seedApplications();

  // Periodo vigente de la junta directiva y representantes de ejemplo (1-10, diurna y nocturna)
  const DEMO_PERIOD = { name: '2025-2026', startDate: '2025-02-01', endDate: '2026-12-31', isCurrent: true, description: 'Junta directiva elegida para el periodo 2025-2026.' };
  if (!(await BoardPeriod.findOne({ where: { companyId: config.companyId } }))) {
    await periodService.create(DEMO_PERIOD, actor);
    log(`periodo ${DEMO_PERIOD.name}`);
    for (const shift of ['day', 'night']) {
      for (let semester = 1; semester <= 10; semester++) {
        await representativeService.create(
          {
            semester,
            shift,
            name: `Representante ${semester}° ${shift === 'day' ? 'diurna' : 'nocturna'}`,
            // Cada representante recibe su cuenta; la clave inicial es este código
            email: `rep${semester}${shift === 'day' ? 'd' : 'n'}@unicartagena.edu.co`,
            studentCode: `09990${shift === 'day' ? 1 : 2}${String(semester).padStart(4, '0')}`,
            isActive: true,
          },
          actor
        );
      }
    }
    log('representantes por semestre (20)');
  }

  for (const [i, m] of data.boardMembers.entries()) {
    if (!(await BoardMember.findOne({ where: { email: m.email, companyId: config.companyId } }))) {
      await boardService.create({ studentCode: `0999000${String(i + 1).padStart(3, '0')}`, ...m }, actor);
      log(`junta directiva ${m.name}`);
    }
  }
  for (const n of data.news) {
    if (!(await News.findOne({ where: { title: n.title, companyId: config.companyId } }))) {
      await newsService.create(n, actor);
      log(`noticia ${n.title.slice(0, 40)}…`);
    }
  }
  for (const e of data.events) {
    if (!(await Event.findOne({ where: { title: e.title, companyId: config.companyId } }))) {
      await eventService.create(e, actor);
      log(`evento ${e.title.slice(0, 40)}…`);
    }
  }
  for (const { subjects, ...c } of data.curricula || []) {
    if (await Curriculum.findOne({ where: { code: c.code, companyId: config.companyId } })) continue;
    await sequelize.transaction(async (transaction) => {
      const created = await Curriculum.create({ ...c, companyId: config.companyId }, { transaction });
      await CurriculumSubject.bulkCreate(
        subjects.map((s) => ({ ...s, curriculumId: created.id, companyId: config.companyId })),
        { transaction }
      );
    });
    log(`pensum ${c.code} (${subjects.length} asignaturas)`);
  }
};

run()
  .then(() => log('listo'))
  .catch((error) => {
    console.error(error);  
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
