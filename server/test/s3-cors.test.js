import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const originalCorsOrigin = process.env.CORS_ORIGIN;

afterEach(() => {
  if (originalCorsOrigin === undefined) {
    delete process.env.CORS_ORIGIN;
  } else {
    process.env.CORS_ORIGIN = originalCorsOrigin;
  }
});

describe('S3 — CORS restricted to CORS_ORIGIN', () => {
  it('S3 rejects attacker origin and allows only the origin listed in CORS_ORIGIN', async () => {
    process.env.CORS_ORIGIN = 'http://localhost:4173';
    const app = createApp();

    const attacker = await request(app)
      .get('/api/khong-ton-tai')
      .set('Origin', 'http://attacker.example');
    expect(attacker.headers['access-control-allow-origin']).toBeUndefined();

    const allowed = await request(app)
      .get('/api/khong-ton-tai')
      .set('Origin', 'http://localhost:4173');
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:4173');
    expect(allowed.headers.vary).toMatch(/Origin/i);

    const preflightAllowed = await request(app)
      .options('/api/auth/login')
      .set('Origin', 'http://localhost:4173')
      .set('Access-Control-Request-Method', 'POST');
    expect(preflightAllowed.status).toBe(204);
    expect(preflightAllowed.headers['access-control-allow-origin']).toBe('http://localhost:4173');

    const preflightAttacker = await request(app)
      .options('/api/auth/login')
      .set('Origin', 'http://attacker.example')
      .set('Access-Control-Request-Method', 'POST');
    expect(preflightAttacker.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('S3 sends no Access-Control-Allow-Origin header when CORS_ORIGIN is empty', async () => {
    delete process.env.CORS_ORIGIN;
    const app = createApp();

    const res = await request(app)
      .get('/api/khong-ton-tai')
      .set('Origin', 'http://attacker.example');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});
