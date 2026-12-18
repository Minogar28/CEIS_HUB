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
