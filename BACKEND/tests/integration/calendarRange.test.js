const { api, createUser, auth, unique, closeDb } = require('../helpers');

afterAll(closeDb);

describe('rango de fechas para el calendario', () => {
  it('eventos: incluye los que tocan algún día del rango', async () => {
    const { token } = await createUser({ permissions: ['events.create'] });
    const mark = unique();
    const create = (startDate, endDate) =>
      api().post('/api/events').set(auth(token)).send({ title: `Evento ${mark} ${startDate}`, type: 'Taller', startDate, endDate, description: 'Descripción suficiente.' });
    await create('2031-01-28', '2031-02-02');
    await create('2031-02-15');
    await create('2031-03-01');

    const res = await api().get(`/api/events?from=2031-02-01&to=2031-02-28&search=${mark}&sortBy=startDate`);
    expect(res.body.data.map((e) => e.startDate)).toEqual(['2031-01-28', '2031-02-15']);
    expect((await api().get('/api/events?from=febrero')).status).toBe(422);
  });

  it('noticias: usa el día de Colombia, no el de UTC', async () => {
    const { token } = await createUser({ permissions: ['news.create'] });
    const mark = unique();
    // 31 de enero a las 22:00 en Colombia = 1 de febrero en UTC
    const created = await api().post('/api/news').set(auth(token)).send({
      title: `Noticia ${mark}`, category: 'CEIS', author: { name: 'Equipo CEIS' }, publishedAt: '2031-02-01T03:00:00.000Z',
      excerpt: 'Resumen suficientemente largo para validar.', content: 'Contenido suficientemente largo para validar.',
    });
    expect(created.status).toBe(201);
    expect((await api().get(`/api/news?from=2031-01-31&to=2031-01-31&search=${mark}`)).body.total).toBe(1);
    expect((await api().get(`/api/news?from=2031-02-01&to=2031-02-28&search=${mark}`)).body.total).toBe(0);
  });
});
