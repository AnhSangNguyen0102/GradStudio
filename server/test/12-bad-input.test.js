import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { closePool, query } from '../src/db/pool.js';
import { seedDatabase } from '../src/db/seed.js';
import { loginAs, upsertBookingFixture, upsertJobFixture } from './helpers/fixtures.js';

const app = createApp();
const NUL = '\u0000';
let linh;
let thao;
let tuan;

const as = (req, token) => req.set('Authorization', `Bearer ${token}`);

function expectFieldError(res, field) {
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('VALIDATION_ERROR');
  expect(res.body.error.fields).toHaveProperty(field);
}

function expectNotFound(res) {
  expect(res.status).toBe(404);
  expect(res.body).toEqual({ error: { code: 'NOT_FOUND', message: expect.any(String) } });
}

beforeAll(async () => {
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'test-only-jwt-secret-for-bad-input-suite';
  }
  await seedDatabase();
  await upsertBookingFixture({ id: 'GS-1024', status: 'BOOKED', paymentStatus: 'DEPOSIT_PAID' });
  await upsertJobFixture({ id: 'job-bad-input', bookingId: 'GS-1024', staffId: 'u-tuan' });
  linh = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');
  thao = await loginAs(app, 'thao@gradstudio.test', 'thao-demo');
  tuan = await loginAs(app, 'tuan@gradstudio.test', 'tuan-demo');
});

afterAll(async () => {
  await closePool();
});

describe('Bad input gets 400 or 404 in the error shape, never 500', () => {
  it('S1 a NUL character in a text field gets 400 with that field and nothing is stored', async () => {
    const request1 = {
      serviceId: 'srv-tot-nghiep',
      shootType: 'Tốt nghiệp cá nhân',
      preferredDate: '2026-10-30',
      preferredTime: '09:00',
      message: 'Còn lịch không?',
    };
    const good = await as(request(app).post('/api/conversations'), linh).send(request1);
    expect(good.status).toBe(201);
    const count = async () =>
      (
        await query(
          'SELECT (SELECT COUNT(*) FROM conversations) AS c, (SELECT COUNT(*) FROM messages) AS m',
        )
      ).rows[0];
    const before = await count();

    for (const field of ['shootType', 'message']) {
      const res = await as(request(app).post('/api/conversations'), linh).send({
        ...request1,
        [field]: `ab${NUL}cd`,
      });
      expectFieldError(res, field);
    }
    const id = good.body.conversation.id;
    expectFieldError(
      await as(request(app).post(`/api/conversations/${id}/messages`), linh).send({
        content: `ab${NUL}cd`,
      }),
      'content',
    );
    expectFieldError(
      await as(request(app).patch('/api/jobs/job-bad-input'), tuan).send({
        status: 'DONE',
        notes: `ab${NUL}cd`,
      }),
      'notes',
    );
    expectFieldError(
      await request(app)
        .post('/api/auth/login')
        .send({ email: `li${NUL}nh@gradstudio.test`, password: 'linh-demo' }),
      'email',
    );
    expect(await count()).toEqual(before);
  });

  it('S1 a NUL character or a broken escape in a path gets 404', async () => {
    const good = await as(request(app).get('/api/jobs/job-bad-input'), thao);
    expect(good.status).toBe(200);

    for (const path of [
      '/api/jobs/%00',
      '/api/payments/%00',
      '/api/packages/%00',
      '/api/bookings/%00/photos',
      '/api/bookings/GS-1024/photos/%00/file',
      '/api/bookings/%zz',
    ]) {
      expectNotFound(await as(request(app).get(path), thao));
    }
  });

  it('a body with an unknown charset or encoding gets 400', async () => {
    const body = JSON.stringify({ email: 'linh@gradstudio.test', password: 'linh-demo' });
    const login = () =>
      request(app).post('/api/auth/login').set('Content-Type', 'application/json');
    expect((await login().send(body)).status).toBe(200);

    expectFieldError(
      await request(app)
        .post('/api/auth/login')
        .set('Content-Type', 'application/json; charset=foo')
        .send(body),
      'body',
    );
    expectFieldError(await login().set('Content-Encoding', 'foo').send(body), 'body');
  });

  it('S5 an upload cut off half-way or without a boundary gets 400 and stores nothing', async () => {
    const upload = () => as(request(app).post('/api/bookings/GS-1024/photos'), tuan);
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46]);
    expect((await upload().attach('file', jpeg, 'a.jpg')).status).toBe(201);
    const count = async () => (await query('SELECT COUNT(*) FROM photos')).rows[0].count;
    const before = await count();

    const cut = '--X\r\nContent-Disposition: form-data; name="file"; filename="a.jpg"\r\n\r\nabc';
    expectFieldError(
      await upload().set('Content-Type', 'multipart/form-data; boundary=X').send(cut),
      'file',
    );
    expectFieldError(await upload().set('Content-Type', 'multipart/form-data').send('abc'), 'file');
    expect(await count()).toBe(before);
  });
});
