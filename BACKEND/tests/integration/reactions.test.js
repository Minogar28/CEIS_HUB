const { api, createUser, auth, closeDb } = require('../helpers');
const { News, Event } = require('../../src/Models');
const config = require('../../src/Config');

afterAll(closeDb);

const newsItem = () =>
  News.create({
    title: 'Noticia con reacciones', slug: `reacciones-${Date.now()}-${Math.random()}`, category: 'CEIS', publishedAt: new Date(),
    authorName: 'CEIS', excerpt: 'Resumen de la noticia de prueba', content: 'Contenido de la noticia de prueba', companyId: config.companyId,
  });
const eventItem = (status) =>
  Event.create({
    title: 'Evento con reacciones', slug: `evento-${Date.now()}-${Math.random()}`, type: 'Taller', status, date: status === 'finished' ? '2026-01-10' : '2027-06-10', time: '10:00',
    location: 'Aula', description: 'Descripción corta', fullDescription: 'Descripción completa', companyId: config.companyId,
  });

describe('reacciones', () => {
  it('un corazón por persona; el visitante solo ve los totales', async () => {
    const news = await newsItem();
    const [ana, beto] = [await createUser(), await createUser()];
    const like = (token, liked) => api().put(`/api/reactions/news/${news.id}/like`).set(auth(token)).send({ liked });

    expect((await api().put(`/api/reactions/news/${news.id}/like`).send({ liked: true })).status).toBe(401);
    expect((await like(ana.token, true)).body).toMatchObject({ id: String(news.id), likes: 1, liked: true });
    await like(ana.token, true);
    expect((await like(beto.token, true)).body.likes).toBe(2);
    expect((await like(beto.token, false)).body).toMatchObject({ likes: 1, liked: false });

    const visitor = await api().get(`/api/reactions/news?ids=${news.id},999999`);
    expect(visitor.status).toBe(200);
    expect(visitor.body).toEqual([
      { id: String(news.id), likes: 1, liked: false, rating: { average: null, count: 0, mine: null } },
      { id: '999999', likes: 0, liked: false, rating: { average: null, count: 0, mine: null } },
    ]);
    expect((await api().get('/api/reactions/news').set(auth(ana.token)).query({ ids: String(news.id) })).body[0].liked).toBe(true);
  });

  it('solo se califican eventos finalizados, de 1 a 5, y 0 quita la calificación', async () => {
    const [open, done] = [await eventItem('open'), await eventItem('finished')];
    const [ana, beto] = [await createUser(), await createUser()];
    const rate = (token, id, value) => api().put(`/api/reactions/events/${id}/rating`).set(auth(token)).send({ value });

    const early = await rate(ana.token, open.id, 4);
    expect(early.status).toBe(409);
    expect(early.body.code).toBe('RATING_NOT_AVAILABLE');
    expect((await rate(ana.token, done.id, 6)).status).toBe(422);

    await rate(ana.token, done.id, 5);
    const second = await rate(beto.token, done.id, 2);
    expect(second.body.rating).toEqual({ average: 3.5, count: 2, mine: 2 });
    expect((await rate(beto.token, done.id, 0)).body.rating).toEqual({ average: 5, count: 1, mine: null });

    const news = await newsItem();
    const onNews = await api().put(`/api/reactions/news/${news.id}/rating`).set(auth(ana.token)).send({ value: 3 });
    expect(onNews.body.code).toBe('RATING_NOT_AVAILABLE');
  });

  it('404 si el contenido no existe y se borran con él', async () => {
    const { token } = await createUser();
    expect((await api().put('/api/reactions/seedbeds/999999/like').set(auth(token)).send({ liked: true })).status).toBe(404);
    expect((await api().get('/api/reactions/otros?ids=1')).status).toBe(422);

    const admin = await createUser({ roles: ['superadmin'] });
    const news = await newsItem();
    await api().put(`/api/reactions/news/${news.id}/like`).set(auth(token)).send({ liked: true });
    expect((await api().delete(`/api/news/${news.id}`).set(auth(admin.token))).status).toBe(204);
    const [[{ count }]] = await News.sequelize.query('SELECT count(*)::int AS count FROM contenido.reacciones WHERE tipo = :t AND entidad_id = :id', {
      replacements: { t: 'news', id: news.id },
    });
    expect(count).toBe(0);
  });
});
