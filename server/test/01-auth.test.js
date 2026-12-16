import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { config } from '../src/config.js';
import { closePool, query } from '../src/db/pool.js';
import { seedDatabase } from '../src/db/seed.js';

function b64url(obj) {
  return Buffer.from(JSON.stringify(obj)).toString('base64url');
}

const app = createApp();

beforeAll(async () => {
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'test-only-jwt-secret-for-auth-suite';
  }
  await seedDatabase();
});

afterAll(async () => {
  await closePool();
});

describe('01-auth — Sign-in, JWT and S1', () => {
  it('POST /api/auth/login signs in demo accounts and returns a JWT with exp <= 24h', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'linh@gradstudio.test', password: 'linh-demo' });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.user).toEqual({
      id: 'u-linh',
      name: 'Nguyễn Thùy Linh',
      email: 'linh@gradstudio.test',
      role: 'customer',
    });
    expect(res.body.user).not.toHaveProperty('password');
    expect(res.body.user).not.toHaveProperty('password_hash');

    const decoded = jwt.verify(res.body.token, config.jwtSecret, { algorithms: ['HS256'] });
    expect(decoded.sub).toBe('u-linh');
    expect(decoded.role).toBe('customer');
    expect(typeof decoded.exp).toBe('number');
    expect(typeof decoded.iat).toBe('number');
    expect(decoded.exp - decoded.iat).toBeLessThanOrEqual(24 * 60 * 60);

    // Demo accounts customer2 and staff3 also sign in cleanly.
    const c2 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'customer2@gradstudio.test', password: 'customer2-demo' });
    expect(c2.status).toBe(200);
    expect(c2.body.user.role).toBe('customer');

    const s3 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'staff3@gradstudio.test', password: 'staff3-demo' });
    expect(s3.status).toBe(200);
    expect(s3.body.user.role).toBe('staff');

    // No plaintext demo password stored in users table.
    const { rows } = await query('SELECT password_hash FROM users WHERE id = $1', ['u-linh']);
    expect(rows[0].password_hash).not.toBe('linh-demo');
    expect(rows[0].password_hash).toMatch(/^\$2[ab]\$/);
  });

  it('POST /api/auth/login validates email and password with 400 VALIDATION_ERROR', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'khong-hop-le', password: '123' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.fields).toHaveProperty('email');
    expect(res.body.error.fields).toHaveProperty('password');
  });

  it('POST /api/auth/login returns the exact same 401 answer for wrong password and unknown email', async () => {
    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: 'linh@gradstudio.test', password: 'sai-mat-khau' });

    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'khong-ton-tai@gradstudio.test', password: 'linh-demo' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
    expect(wrongPassword.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it("S1 sign-in rejects SQL injection strings (' OR '1'='1, '; DROP TABLE users; --) without 500", async () => {
    const payloads = [
      { email: "' OR '1'='1", password: "' OR '1'='1" },
      { email: "'; DROP TABLE users; --", password: 'password123' },
      { email: 'linh@gradstudio.test', password: "' OR '1'='1" },
      { email: 'linh@gradstudio.test', password: "'; DROP TABLE users; --" },
      { email: "'OR'1'='1@gradstudio.test", password: 'password123' },
    ];

    for (const payload of payloads) {
      const res = await request(app).post('/api/auth/login').send(payload);
      expect([400, 401]).toContain(res.status);
      expect(res.body).toHaveProperty('error.code');
      expect(res.body).toHaveProperty('error.message');
    }

    // Valid sign-in must still succeed (proves users table intact and endpoint exists).
    const ok = await request(app)
      .post('/api/auth/login')
      .send({ email: 'linh@gradstudio.test', password: 'linh-demo' });
    expect(ok.status).toBe(200);
    expect(typeof ok.body.token).toBe('string');
  });

  it('GET /api/auth/me returns user for valid JWT and 401 for missing, wrong-secret, alg:none, expired, and edited tokens', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'linh@gradstudio.test', password: 'linh-demo' });
    expect(login.status).toBe(200);
    const validToken = login.body.token;

    // Valid token -> 200
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${validToken}`);
    expect(me.status).toBe(200);
    expect(me.body.user).toEqual({
      id: 'u-linh',
      name: 'Nguyễn Thùy Linh',
      email: 'linh@gradstudio.test',
      role: 'customer',
    });

    // 1. Missing token
    const noToken = await request(app).get('/api/auth/me');
    expect(noToken.status).toBe(401);
    expect(noToken.body.error.code).toBe('UNAUTHENTICATED');

    // 2. Signed with another secret
    const wrongSecretToken = jwt.sign({ sub: 'u-linh', role: 'customer' }, 'wrong-secret', {
      algorithm: 'HS256',
      expiresIn: '1h',
    });
    const wrongSecret = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${wrongSecretToken}`);
    expect(wrongSecret.status).toBe(401);

    // 3. alg: none token
    const algNoneToken = `${b64url({ alg: 'none', typ: 'JWT' })}.${b64url({
      sub: 'u-linh',
      role: 'customer',
      exp: Math.floor(Date.now() / 1000) + 3600,
    })}.`;
    const algNone = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${algNoneToken}`);
    expect(algNone.status).toBe(401);

    // 4. Expired token
    const expiredToken = jwt.sign({ sub: 'u-linh', role: 'customer' }, config.jwtSecret, {
      algorithm: 'HS256',
      expiresIn: -60,
    });
    const expired = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(expired.status).toBe(401);

    // 5. Token whose payload was edited (role escalated to superadmin, original signature kept)
    const [headerPart, , sigPart] = validToken.split('.');
    const tamperedPayload = b64url({
      sub: 'u-linh',
      role: 'superadmin',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    const editedToken = `${headerPart}.${tamperedPayload}.${sigPart}`;
    const edited = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${editedToken}`);
    expect(edited.status).toBe(401);
  });

  it('POST /api/auth/logout returns 204 for valid JWT and 401 without token', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'linh@gradstudio.test', password: 'linh-demo' });
    expect(login.status).toBe(200);

    const logoutOk = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${login.body.token}`);
    expect(logoutOk.status).toBe(204);

    const logoutNoToken = await request(app).post('/api/auth/logout');
    expect(logoutNoToken.status).toBe(401);
  });
});
