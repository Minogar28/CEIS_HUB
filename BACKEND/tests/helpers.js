const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const request = require('supertest');
const app = require('../src/app');
const sequelize = require('../src/Database/postgres/sequelize');
const config = require('../src/Config');
const { User, Role, Permission, UserRole, RolePermission } = require('../src/Models');

const PASSWORD = 'Clave1234';
const api = () => request(app);
const unique = () => crypto.randomBytes(4).toString('hex');

/**
 * Crea un usuario de prueba con roles de sistema (slugs) y/o un rol ad-hoc con
 * permisos concretos. Devuelve { user, token }.
 */
const createUser = async ({ roles = [], permissions = [], active = true, email, studentCode } = {}) => {
  const id = unique();
  const user = await User.create({
    username: `test_${id}`,
    email: email || `test_${id}@unicartagena.edu.co`,
    passwordHash: await bcrypt.hash(PASSWORD, 4),
    firstName: 'Test',
    lastName: id,
    studentCode: studentCode || null,
    isActive: active,
    companyId: config.companyId,
  });

  const roleIds = [];
  for (const slug of roles) {
    const role = await Role.findOne({ where: { slug, companyId: config.companyId } });
    roleIds.push(role.id);
  }
  if (permissions.length) {
    const role = await Role.create({ name: `Rol ${id}`, slug: `rol-${id}`, companyId: config.companyId });
    const perms = await Permission.findAll({ where: { key: permissions } });
    await RolePermission.bulkCreate(perms.map((p) => ({ roleId: role.id, permissionId: p.id })));
    roleIds.push(role.id);
  }
  await UserRole.bulkCreate(roleIds.map((roleId) => ({ userId: user.id, roleId })));

  let token = null;
  if (active) {
    const res = await api().post('/api/auth/login').send({ email: user.email, password: PASSWORD });
    token = res.body.token;
  }
  return { user, token };
};

const auth = (token) => ({ Authorization: `Bearer ${token}` });

const closeDb = () => sequelize.close();

module.exports = { api, createUser, auth, unique, closeDb, PASSWORD };
