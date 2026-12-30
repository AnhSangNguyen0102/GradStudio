import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { closePool, query } from '../src/db/pool.js';
import { seedDatabase } from '../src/db/seed.js';
import { signVnpayParams } from '../src/lib/vnpay.js';
import { loginAs, upsertBookingFixture } from './helpers/fixtures.js';

const app = createApp();
const TMN_CODE = 'TESTTMN';
const HASH_SECRET = 'test-only-vnpay-hash-secret-32chars-012345';
const savedEnv = {};

beforeAll(() => {
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'test-only-jwt-secret-for-concurrent-suite';
  }
  for (const key of ['VNP_TMN_CODE', 'VNP_HASH_SECRET']) savedEnv[key] = process.env[key];
  process.env.VNP_TMN_CODE = TMN_CODE;
  process.env.VNP_HASH_SECRET = HASH_SECRET;
});

beforeEach(async () => {
  await seedDatabase();
});

afterAll(async () => {
  for (const [key, value] of Object.entries(savedEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  await closePool();
});

describe('06-payments — deposits confirmed at the same moment', () => {
  it('R4 of five deposits confirmed at once for the same people and room, exactly one holds the slot', async () => {
    const linh = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');
    const post = (url, body) =>
      request(app).post(url).set('Authorization', `Bearer ${linh}`).send(body);

    const ids = ['GS-1024', 'GS-1025', 'GS-1026', 'GS-1027', 'GS-1028'];
    const results = [];
    for (const id of ids) {
      await upsertBookingFixture({ id, status: 'PENDING_DEPOSIT', paymentStatus: 'UNPAID' });
      const created = await post('/api/payments', { bookingId: id, phase: 'deposit' });
      expect(created.status).toBe(201);
      const params = {
        vnp_TmnCode: TMN_CODE,
        vnp_TxnRef: created.body.payment.id,
        vnp_Amount: String(created.body.payment.amount * 100),
        vnp_ResponseCode: '00',
        vnp_TransactionStatus: '00',
      };
      results.push({ ...params, vnp_SecureHash: signVnpayParams(params, HASH_SECRET) });
    }

    const answers = await Promise.all(
      results.map((params) => post('/api/payments/vnpay-return', { params })),
    );
    expect(answers.map((a) => a.status).sort()).toEqual([200, 409, 409, 409, 409]);
    for (const refused of answers.filter((a) => a.status === 409)) {
      expect(refused.body.error.code).toBe('SLOT_CONFLICT');
    }

    const booked = await query("SELECT id FROM bookings WHERE status = 'BOOKED'");
    expect(booked.rows).toHaveLength(1);
    const holders = await query('SELECT DISTINCT booking_id FROM busy_blocks');
    expect(holders.rows).toEqual([{ booking_id: booked.rows[0].id }]);
  });
});
