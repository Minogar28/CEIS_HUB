const express = require('express');
const request = require('supertest');
const { createLimiter, byUser } = require('../../src/Middlewares/rateLimit');

it('el límite de subidas cuenta por cuenta, no por IP', async () => {
  const app = express();
  app.use((req, res, next) => {
    req.user = { id: req.headers['x-user'] };
    next();
  });
  app.post('/', createLimiter({ limit: 2, message: 'Demasiados', keyGenerator: byUser }), (req, res) => res.json({}));
  const send = (user) => request(app).post('/').set('x-user', user);

  expect((await send('1')).status).toBe(200);
  expect((await send('1')).status).toBe(200);
  const blocked = await send('1');
  expect(blocked.status).toBe(429);
  expect(blocked.body.code).toBe('TOO_MANY_REQUESTS');
  expect((await send('2')).status).toBe(200);
});

it('cada función tiene su propio cupo: agotar el de contacto no bloquea el login', async () => {
  const app = express();
  const contact = createLimiter({ limit: 2, message: 'Demasiados' });
  const login = createLimiter({ limit: 2, message: 'Demasiados', skipSuccessfulRequests: true });
  app.post('/contact', contact, (req, res) => res.json({}));
  app.post('/login', login, (req, res) => res.json({}));

  await request(app).post('/contact');
  await request(app).post('/contact');
  expect((await request(app).post('/contact')).status).toBe(429);
  expect((await request(app).post('/login')).status).toBe(200);
});

it('en el login solo cuentan los intentos fallidos', async () => {
  const app = express();
  app.use(express.json());
  app.post('/login', createLimiter({ limit: 2, message: 'Demasiados', skipSuccessfulRequests: true }), (req, res) =>
    res.status(req.body.ok ? 200 : 401).json({})
  );
  const attempt = (ok) => request(app).post('/login').send({ ok });

  for (let i = 0; i < 5; i += 1) expect((await attempt(true)).status).toBe(200);
  expect((await attempt(false)).status).toBe(401);
  expect((await attempt(false)).status).toBe(401);
  expect((await attempt(true)).status).toBe(429);
});

it('el login, el registro, el contacto y las inscripciones usan limitadores distintos', () => {
  const limiters = require('../../src/Middlewares/rateLimit');
  const names = ['loginLimiter', 'registerLimiter', 'accountRecoveryLimiter', 'contactLimiter', 'enrollmentLimiter'];
  const instances = names.map((name) => limiters[name]);
  instances.forEach((fn) => expect(typeof fn).toBe('function'));
  expect(new Set(instances).size).toBe(names.length);
});
