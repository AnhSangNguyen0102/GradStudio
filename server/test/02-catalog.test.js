import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { closePool } from '../src/db/pool.js';
import { seedDatabase } from '../src/db/seed.js';

const app = createApp();

beforeAll(async () => {
  await seedDatabase();
});

afterAll(async () => {
  await closePool();
});

describe('02-catalog — Public studio catalog and S1 query checks', () => {
  it('GET /api/services returns the 3 studio services with packageIds', async () => {
    const res = await request(app).get('/api/services');

    expect(res.status).toBe(200);
    expect(res.body.services).toHaveLength(3);
    expect(res.body.services[0]).toEqual({
      id: 'srv-ky-yeu',
      name: 'Kỷ yếu lớp',
      shortDescription: expect.any(String),
      fromPrice: 350000,
      priceUnit: 'per_person',
      packageIds: ['pkg-ky-yeu-co-ban', 'pkg-ky-yeu-lop-tron-goi'],
    });
    expect(res.body.services[1]).toMatchObject({
      id: 'srv-tot-nghiep',
      fromPrice: 1800000,
      priceUnit: 'per_booking',
      packageIds: ['pkg-tot-nghiep-premium'],
    });
  });

  it('GET /api/packages and GET /api/packages/:id return packages, filter by serviceId, validate 400 and return 404 for unknown id', async () => {
    const all = await request(app).get('/api/packages');
    expect(all.status).toBe(200);
    expect(all.body.packages).toHaveLength(4);

    const filtered = await request(app).get('/api/packages?serviceId=srv-tot-nghiep');
    expect(filtered.status).toBe(200);
    expect(filtered.body.packages).toHaveLength(1);
    expect(filtered.body.packages[0]).toMatchObject({
      id: 'pkg-tot-nghiep-premium',
      serviceId: 'srv-tot-nghiep',
      name: 'Gói Tốt nghiệp Premium',
      durationMinutes: 120,
      editedPhotos: 30,
      price: 1800000,
      isPopular: true,
    });
    expect(Array.isArray(filtered.body.packages[0].includes)).toBe(true);

    const empty = await request(app).get('/api/packages?serviceId=srv-khong-ton-tai');
    expect(empty.status).toBe(200);
    expect(empty.body).toEqual({ packages: [] });

    const invalid = await request(app).get('/api/packages?serviceId=invalid!id');
    expect(invalid.status).toBe(400);
    expect(invalid.body.error.code).toBe('VALIDATION_ERROR');
    expect(invalid.body.error.fields).toHaveProperty('serviceId');

    const one = await request(app).get('/api/packages/pkg-tot-nghiep-premium');
    expect(one.status).toBe(200);
    expect(one.body.package).toMatchObject({
      id: 'pkg-tot-nghiep-premium',
      price: 1800000,
      editedPhotos: 30,
    });

    const missing = await request(app).get('/api/packages/pkg-khong-ton-tai');
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('NOT_FOUND');
  });

  it('GET /api/extras, /api/samples and /api/reviews return seeded catalog items', async () => {
    const extras = await request(app).get('/api/extras');
    expect(extras.status).toBe(200);
    expect(extras.body.extras).toHaveLength(3);
    expect(extras.body.extras[0]).toEqual({
      id: 'ext-makeup',
      name: 'Makeup & làm tóc',
      price: 350000,
    });

    const allSamples = await request(app).get('/api/samples');
    expect(allSamples.status).toBe(200);
    expect(allSamples.body.samples).toHaveLength(3);

    const filteredSamples = await request(app).get('/api/samples?serviceId=srv-tot-nghiep');
    expect(filteredSamples.status).toBe(200);
    expect(filteredSamples.body.samples).toHaveLength(1);
    expect(filteredSamples.body.samples[0]).toMatchObject({
      id: 'smp-tot-nghiep-01',
      serviceId: 'srv-tot-nghiep',
      url: '/assets/samples/tot-nghiep-01.svg',
      credit: {
        author: 'GradStudio Illustration',
        site: 'GradStudio',
        sourceUrl: '/samples/tot-nghiep-01',
      },
    });

    const badSamples = await request(app).get('/api/samples?serviceId=bad%20id!');
    expect(badSamples.status).toBe(400);
    expect(badSamples.body.error.code).toBe('VALIDATION_ERROR');
    expect(badSamples.body.error.fields).toHaveProperty('serviceId');

    const reviews = await request(app).get('/api/reviews');
    expect(reviews.status).toBe(200);
    expect(reviews.body.reviews).toHaveLength(8);
    expect(reviews.body.reviews[0]).toMatchObject({
      id: 'rev-01',
      authorInitials: 'BN',
      rating: 5,
      serviceId: 'srv-ky-yeu',
      date: '2026-10-12',
    });
  });

  it("S1 catalog ?serviceId= filters reject SQL injection strings (' OR '1'='1, '; DROP TABLE packages; --) without 500", async () => {
    const sqliValues = ["' OR '1'='1", "'; DROP TABLE packages; --"];

    for (const endpoint of ['/api/packages', '/api/samples']) {
      for (const bad of sqliValues) {
        const res = await request(app).get(endpoint).query({ serviceId: bad });
        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe('VALIDATION_ERROR');
        expect(res.body.error.fields).toHaveProperty('serviceId');
      }
    }

    const sqliPath = await request(app).get(`/api/packages/${encodeURIComponent("' OR '1'='1")}`);
    expect(sqliPath.status).toBe(404);
    expect(sqliPath.body.error.code).toBe('NOT_FOUND');

    // Valid query must still succeed afterwards (proves tables intact and endpoint exists).
    const ok = await request(app).get('/api/packages?serviceId=srv-tot-nghiep');
    expect(ok.status).toBe(200);
    expect(ok.body.packages).toHaveLength(1);
    expect(ok.body.packages[0].id).toBe('pkg-tot-nghiep-premium');
  });
});
