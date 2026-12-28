const bcrypt = require('bcryptjs');
const { closeDb } = require('../helpers');
const sequelize = require('../../src/Database/postgres/sequelize');
const config = require('../../src/Config');
const { User, Role, BoardMember, Seedbed } = require('../../src/Models');
const slugify = require('../../src/Shared/slugify');
const { seed, semesterOf } = require('../../src/Database/seeders/20261227000014-miembros-y-semilleros');

const members = require('../../src/Database/seeders/data/miembros-ceis.example.json');
const seedbeds = require('../../src/Database/seeders/data/semilleros.json');

afterAll(closeDb);

describe('Seeder de miembros y semilleros', () => {
  it('calcula el semestre a partir del ingreso', () => {
    const dec2026 = new Date(2026, 11, 27);
    expect(semesterOf('2026-2', dec2026)).toBe(1);
    expect(semesterOf('2025-1', dec2026)).toBe(4);
    expect(semesterOf('2021-1', dec2026)).toBe(12);
    expect(semesterOf('2021-1', new Date(2027, 2, 1))).toBe(12);
  });

  it('crea cuentas, junta y semilleros, y repetirlo no duplica ni pisa', async () => {
    const transaction = await sequelize.transaction();
    try {
      const emails = members.map((m) => m.email);
      const slugs = seedbeds.map((s) => slugify(s.acronym));
      // Por correo y slug: otras pruebas pueden haber creado antes alguna de estas cuentas
      const count = async () => [
        await User.count({ where: { email: emails }, transaction }),
        await BoardMember.count({ where: { email: emails, isActive: true, role: members.map((m) => m.position).filter(Boolean) }, transaction }),
        await Seedbed.count({ where: { slug: slugs }, transaction }),
      ];
      await seed(sequelize, transaction, members);
      const after = await count();
      expect(after).toEqual([members.length, 5, seedbeds.length]);

      const { email, studentCode } = members[1];
      const find = () => User.scope('withPassword').findOne({ where: { email }, include: [{ model: Role, as: 'roles' }], transaction });
      const user = await find();
      expect(user).toMatchObject({ studentCode, shift: 'day', mustChangePassword: true, isActive: true });
      expect(user.roles.map((r) => r.slug)).toEqual(['miembro-ceis']);
      expect(await bcrypt.compare(studentCode, user.passwordHash)).toBe(true);
      const position = await BoardMember.findOne({ where: { email }, transaction });
      expect(position).toMatchObject({ role: 'Vicepresidente', userId: user.id, companyId: config.companyId });

      const sac = await Seedbed.findOne({ where: { slug: 'sac' }, transaction });
      expect(sac.teachers).toHaveLength(2);
      expect(sac.foundedAt).toBeNull();

      await user.update({ passwordHash: 'otra', semester: 3 }, { transaction });
      await seed(sequelize, transaction, members);
      expect(await count()).toEqual(after);
      expect(await find()).toMatchObject({ passwordHash: 'otra', semester: 3 });
    } finally {
      await transaction.rollback();
    }
  });
});
