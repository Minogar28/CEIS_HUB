const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const request = require('supertest');
const app = require('../src/app');
const sequelize = require('../src/Database/postgres/sequelize');
const config = require('../src/Config');
const { User, Role, Permission, UserRole, RolePermission } = require('../src/Models');

const { ACCESS_COOKIE } = require('../src/Shared/sessionCookies');

const PASSWORD = 'Clave1234';
// Con OPENAPI_EXAMPLES_FILE las respuestas se anotan como ejemplos de Swagger (npm run swagger:examples)
const target = process.env.OPENAPI_EXAMPLES_FILE ? require('./openapiRecorder')(app, process.env.OPENAPI_EXAMPLES_FILE) : app;
const api = () => request(target);
const unique = () => crypto.randomBytes(4).toString('hex');

/** Valor de una cookie puesta por la respuesta. */
const cookieValue = (res, name) => {
  const cookie = (res.headers['set-cookie'] || []).find((c) => c.startsWith(`${name}=`));
  return cookie ? cookie.slice(name.length + 1).split(';')[0] : null;
};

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
    token = cookieValue(res, ACCESS_COOKIE);
  }
  return { user, token };
};

const auth = (token) => ({ Authorization: `Bearer ${token}` });

const closeDb = () => sequelize.close();

/** Los correos de cuenta se envían sin esperar: espera a que llegue uno al buzón de pruebas. */
const waitForMail = async (to, match = () => true) => {
  const { outbox } = require('../src/Integrations/mail');
  for (let i = 0; i < 100; i += 1) {
    const found = outbox.filter((m) => m.to === to && match(m)).pop();
    if (found) return found;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  throw new Error(`No llegó el correo a ${to}`);
};

module.exports = { cookieValue, api, createUser, auth, unique, closeDb, waitForMail, PASSWORD };
