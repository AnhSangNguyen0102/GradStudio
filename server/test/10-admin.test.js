import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { closePool, query } from '../src/db/pool.js';
import { seedDatabase } from '../src/db/seed.js';

const app = createApp();

const VALID_OPENING_HOURS = [
  { weekday: 1, isClosed: false, open: '08:00', close: '18:00' },
  { weekday: 2, isClosed: false, open: '08:00', close: '18:00' },
  { weekday: 3, isClosed: false, open: '08:00', close: '18:00' },
  { weekday: 4, isClosed: false, open: '08:00', close: '18:00' },
  { weekday: 5, isClosed: false, open: '08:00', close: '18:00' },
  { weekday: 6, isClosed: false, open: '08:00', close: '19:00' },
  { weekday: 7, isClosed: false, open: '09:00', close: '17:00' },
];

async function loginAs(email, password) {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  expect(res.status).toBe(200);
  return res.body.token;
}

beforeEach(async () => {
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'test-only-jwt-secret-for-admin-suite';
  }
  await seedDatabase();
});

afterAll(async () => {
  await closePool();
});

describe('10-admin — Admin accounts, settings, and S4 role checks', () => {
  it('S4 thao and linh cannot manage admin accounts or change settings (403) while superadmin can', async () => {
    const thaoToken = await loginAs('thao@gradstudio.test', 'thao-demo');
    const linhToken = await loginAs('linh@gradstudio.test', 'linh-demo');
    const superToken = await loginAs('superadmin@gradstudio.test', 'superadmin-demo');

    // Unauthenticated -> 401
    expect((await request(app).get('/api/admin/accounts')).status).toBe(401);
    expect((await request(app).post('/api/admin/accounts').send({})).status).toBe(401);
    expect((await request(app).get('/api/settings')).status).toBe(401);
    expect((await request(app).put('/api/settings').send({})).status).toBe(401);

    // thao (admin) -> 403 on admin accounts and PUT /api/settings
    for (const token of [thaoToken, linhToken]) {
      const listRes = await request(app)
        .get('/api/admin/accounts')
        .set('Authorization', `Bearer ${token}`);
      expect(listRes.status).toBe(403);
      expect(listRes.body.error.code).toBe('FORBIDDEN');

      const createRes = await request(app)
        .post('/api/admin/accounts')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Lan',
          email: 'lan.admin@gradstudio.test',
          role: 'admin',
          password: 'lan-admin-demo',
        });
      expect(createRes.status).toBe(403);
      expect(createRes.body.error.code).toBe('FORBIDDEN');

      const putSettingsRes = await request(app)
        .put('/api/settings')
        .set('Authorization', `Bearer ${token}`)
        .send({ openingHours: VALID_OPENING_HOURS, reminderHoursBefore: 12 });
      expect(putSettingsRes.status).toBe(403);
      expect(putSettingsRes.body.error.code).toBe('FORBIDDEN');
    }

    // Any signed-in role (e.g. linh) may read GET /api/settings
    const linhSettings = await request(app)
      .get('/api/settings')
      .set('Authorization', `Bearer ${linhToken}`);
    expect(linhSettings.status).toBe(200);
    expect(linhSettings.body.reminderHoursBefore).toBe(24);
    expect(linhSettings.body.openingHours).toHaveLength(7);

    // superadmin succeeds on GET /api/admin/accounts?role=staff
    const staffList = await request(app)
      .get('/api/admin/accounts?role=staff')
      .set('Authorization', `Bearer ${superToken}`);
    expect(staffList.status).toBe(200);
    expect(staffList.body.accounts.map((a) => a.id).sort()).toEqual([
      'u-mai',
      'u-staff3',
      'u-tuan',
    ]);
    for (const acc of staffList.body.accounts) {
      expect(acc).not.toHaveProperty('password');
      expect(acc).not.toHaveProperty('password_hash');
    }

    // superadmin succeeds on POST /api/admin/accounts and created account can sign in
    const created = await request(app)
      .post('/api/admin/accounts')
      .set('Authorization', `Bearer ${superToken}`)
      .send({
        name: 'Lan',
        email: 'lan.admin@gradstudio.test',
        role: 'admin',
        password: 'lan-admin-demo',
      });
    expect(created.status).toBe(201);
    expect(created.body.account).toMatchObject({
      name: 'Lan',
      email: 'lan.admin@gradstudio.test',
      role: 'admin',
      isActive: true,
    });
    expect(typeof created.body.account.id).toBe('string');
    expect(created.body.account).not.toHaveProperty('password');

    const { rows } = await query('SELECT password_hash FROM users WHERE email = $1', [
      'lan.admin@gradstudio.test',
    ]);
    expect(rows[0].password_hash).not.toBe('lan-admin-demo');
    expect(rows[0].password_hash).toMatch(/^\$2[ab]\$/);

    const lanToken = await loginAs('lan.admin@gradstudio.test', 'lan-admin-demo');
    expect(typeof lanToken).toBe('string');

    // superadmin succeeds on PUT /api/settings and change persists
    const saved = await request(app)
      .put('/api/settings')
      .set('Authorization', `Bearer ${superToken}`)
      .send({ openingHours: VALID_OPENING_HOURS, reminderHoursBefore: 12 });
    expect(saved.status).toBe(200);
    expect(saved.body.reminderHoursBefore).toBe(12);
    expect(saved.body.openingHours[5].close).toBe('19:00');

    const reloaded = await request(app)
      .get('/api/settings')
      .set('Authorization', `Bearer ${superToken}`);
    expect(reloaded.status).toBe(200);
    expect(reloaded.body.reminderHoursBefore).toBe(12);
  });

  it("S1 GET /api/admin/accounts?role= rejects SQL injection strings (' OR '1'='1, '; DROP TABLE users; --)", async () => {
    const superToken = await loginAs('superadmin@gradstudio.test', 'superadmin-demo');

    for (const badRole of ["' OR '1'='1", "'; DROP TABLE users; --", 'customer']) {
      const res = await request(app)
        .get('/api/admin/accounts')
        .query({ role: badRole })
        .set('Authorization', `Bearer ${superToken}`);
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(res.body.error.fields).toHaveProperty('role');
    }

    // Valid filter still works afterwards
    const ok = await request(app)
      .get('/api/admin/accounts?role=admin')
      .set('Authorization', `Bearer ${superToken}`);
    expect(ok.status).toBe(200);
    expect(ok.body.accounts.map((a) => a.id)).toEqual(['u-thao']);
  });

  it('POST /api/admin/accounts validates fields (400) and rejects duplicate email (409 EMAIL_TAKEN)', async () => {
    const superToken = await loginAs('superadmin@gradstudio.test', 'superadmin-demo');

    const bad = await request(app)
      .post('/api/admin/accounts')
      .set('Authorization', `Bearer ${superToken}`)
      .send({ name: 'A', email: 'sai-email', role: 'customer', password: '123' });
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe('VALIDATION_ERROR');
    expect(bad.body.error.fields).toHaveProperty('name');
    expect(bad.body.error.fields).toHaveProperty('email');
    expect(bad.body.error.fields).toHaveProperty('role');
    expect(bad.body.error.fields).toHaveProperty('password');

    const dup = await request(app)
      .post('/api/admin/accounts')
      .set('Authorization', `Bearer ${superToken}`)
      .send({
        name: 'Thảo B',
        email: 'thao@gradstudio.test',
        role: 'admin',
        password: 'thao-demo-2',
      });
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe('EMAIL_TAKEN');
  });

  it('PUT /api/settings validates openingHours and reminderHoursBefore with 400 VALIDATION_ERROR', async () => {
    const superToken = await loginAs('superadmin@gradstudio.test', 'superadmin-demo');

    const invalidHours = VALID_OPENING_HOURS.map((d) =>
      d.weekday === 3 ? { ...d, open: '18:00', close: '09:00' } : d,
    );

    const res = await request(app)
      .put('/api/settings')
      .set('Authorization', `Bearer ${superToken}`)
      .send({ openingHours: invalidHours, reminderHoursBefore: 96 });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.fields).toHaveProperty('openingHours.2.close');
    expect(res.body.error.fields).toHaveProperty('reminderHoursBefore');
  });
});
