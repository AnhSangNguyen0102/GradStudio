import crypto from 'node:crypto';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { closePool, query } from '../src/db/pool.js';
import { seedDatabase } from '../src/db/seed.js';
import {
  loginAs,
  upsertBookingFixture,
  upsertBusyBlockFixture,
  upsertJobFixture,
  upsertPhotoFixture,
} from './helpers/fixtures.js';

const app = createApp();

const TEST_VNP_TMN_CODE = 'TESTTMN';
const TEST_VNP_HASH_SECRET = 'test-only-vnpay-hash-secret-32chars-012345';
const TEST_VNP_URL = 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html';
const TEST_VNP_RETURN_URL = 'http://localhost:4173/thanh-toan/ket-qua';

let savedEnv;

function vnpEncode(value) {
  return encodeURIComponent(String(value)).replace(/%20/g, '+');
}

function signVnpayParams(params, secret = TEST_VNP_HASH_SECRET) {
  const keys = Object.keys(params)
    .filter(
      (k) =>
        k.startsWith('vnp_') &&
        k !== 'vnp_SecureHash' &&
        k !== 'vnp_SecureHashType' &&
        params[k] !== undefined &&
        params[k] !== null &&
        String(params[k]) !== '',
    )
    .sort();
  const signData = keys.map((k) => `${vnpEncode(k)}=${vnpEncode(params[k])}`).join('&');
  const hash = crypto.createHmac('sha512', secret).update(signData, 'utf8').digest('hex');
  return { ...params, vnp_SecureHash: hash };
}

beforeAll(() => {
  savedEnv = {
    VNP_TMN_CODE: process.env.VNP_TMN_CODE,
    VNP_HASH_SECRET: process.env.VNP_HASH_SECRET,
    VNP_URL: process.env.VNP_URL,
    VNP_RETURN_URL: process.env.VNP_RETURN_URL,
  };
  process.env.VNP_TMN_CODE = TEST_VNP_TMN_CODE;
  process.env.VNP_HASH_SECRET = TEST_VNP_HASH_SECRET;
  process.env.VNP_URL = TEST_VNP_URL;
  process.env.VNP_RETURN_URL = TEST_VNP_RETURN_URL;
});

beforeEach(async () => {
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'test-only-jwt-secret-for-payments-suite';
  }
  await seedDatabase();
  await upsertBookingFixture({
    id: 'GS-1024',
    customerId: 'u-linh',
    serviceId: 'srv-tot-nghiep',
    packageId: 'pkg-tot-nghiep-premium',
    date: '2026-10-24',
    totalPrice: 1800000,
    depositAmount: 540000,
    remainingAmount: 1260000,
    status: 'PENDING_DEPOSIT',
    paymentStatus: 'UNPAID',
  });
});

afterAll(async () => {
  for (const [key, val] of Object.entries(savedEnv)) {
    if (val === undefined) delete process.env[key];
    else process.env[key] = val;
  }
  await closePool();
});

describe('06-payments — Server-computed amounts (R3), deposit clash check (R4), remainder gate (R6), VNPay signature & idempotency (R8), S4 & S1', () => {
  it('R3 & S4 & S1: creates signed VNPay session ignoring client amount/price, enforces ownership, and validates filters', async () => {
    const linhToken = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');
    const customer2Token = await loginAs(app, 'customer2@gradstudio.test', 'customer2-demo');
    const thaoToken = await loginAs(app, 'thao@gradstudio.test', 'thao-demo');
    const tuanToken = await loginAs(app, 'tuan@gradstudio.test', 'tuan-demo');

    // Unauthenticated -> 401
    expect((await request(app).get('/api/payments')).status).toBe(401);
    expect(
      (await request(app).post('/api/payments').send({ bookingId: 'GS-1024', phase: 'deposit' }))
        .status,
    ).toBe(401);
    expect(
      (await request(app).post('/api/payments/vnpay-return').send({ params: {} })).status,
    ).toBe(401);

    // Staff cannot list payments -> 403
    const staffList = await request(app)
      .get('/api/payments')
      .set('Authorization', `Bearer ${tuanToken}`);
    expect(staffList.status).toBe(403);

    // Validation 400 (empty bookingId, invalid phase, external returnPath)
    const badCreate = await request(app)
      .post('/api/payments')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ bookingId: '', phase: 'full', returnPath: 'https://evil.example' });
    expect(badCreate.status).toBe(400);
    expect(badCreate.body.error.code).toBe('VALIDATION_ERROR');
    expect(badCreate.body.error.fields).toHaveProperty('bookingId');
    expect(badCreate.body.error.fields).toHaveProperty('phase');
    expect(badCreate.body.error.fields).toHaveProperty('returnPath');

    // S4: customer2 cannot create payment for Linh's GS-1024
    const c2Create = await request(app)
      .post('/api/payments')
      .set('Authorization', `Bearer ${customer2Token}`)
      .send({ bookingId: 'GS-1024', phase: 'deposit' });
    expect(c2Create.status).toBe(403);
    expect(c2Create.body.error.code).toBe('FORBIDDEN');

    // R3: client sends forged amount=1 and price=0 -> server computes 540000 from booking
    const createRes = await request(app)
      .post('/api/payments')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({
        bookingId: 'GS-1024',
        phase: 'deposit',
        amount: 1,
        price: 0,
        returnPath: '/lich-chup-cua-toi',
      });
    expect(createRes.status).toBe(201);
    const payment = createRes.body.payment;
    expect(payment).toMatchObject({
      bookingId: 'GS-1024',
      phase: 'deposit',
      amount: 540000,
      status: 'pending',
      returnPath: '/lich-chup-cua-toi',
    });

    // Signed VNPay URL check
    const gatewayUrl = new URL(payment.gatewayUrl);
    expect(`${gatewayUrl.origin}${gatewayUrl.pathname}`).toBe(TEST_VNP_URL);
    expect(gatewayUrl.searchParams.get('vnp_TmnCode')).toBe(TEST_VNP_TMN_CODE);
    expect(gatewayUrl.searchParams.get('vnp_Amount')).toBe('54000000');
    expect(gatewayUrl.searchParams.get('vnp_TxnRef')).toBe(payment.id);
    expect(gatewayUrl.searchParams.get('vnp_ReturnUrl')).toBe(TEST_VNP_RETURN_URL);

    const urlParams = Object.fromEntries(gatewayUrl.searchParams.entries());
    const expectedSigned = signVnpayParams(urlParams);
    expect(gatewayUrl.searchParams.get('vnp_SecureHash')).toBe(expectedSigned.vnp_SecureHash);

    // S4: customer2 cannot read Linh's payment session; Linh and admin can
    const c2Read = await request(app)
      .get(`/api/payments/${payment.id}`)
      .set('Authorization', `Bearer ${customer2Token}`);
    expect(c2Read.status).toBe(403);

    const linhRead = await request(app)
      .get(`/api/payments/${payment.id}`)
      .set('Authorization', `Bearer ${linhToken}`);
    expect(linhRead.status).toBe(200);
    expect(linhRead.body.payment).toMatchObject({
      id: payment.id,
      bookingId: 'GS-1024',
      packageName: 'Gói Tốt nghiệp Premium',
      amount: 540000,
      status: 'pending',
      bookingStatus: 'PENDING_DEPOSIT',
      paymentStatus: 'UNPAID',
    });

    const adminList = await request(app)
      .get('/api/payments?bookingId=GS-1024')
      .set('Authorization', `Bearer ${thaoToken}`);
    expect(adminList.status).toBe(200);
    expect(adminList.body.payments.map((p) => p.id)).toContain(payment.id);

    // S1: SQL injection payloads on ?bookingId= rejected with 400
    for (const payload of ["' OR '1'='1", "'; DROP TABLE payments; --"]) {
      const sqli = await request(app)
        .get('/api/payments')
        .query({ bookingId: payload })
        .set('Authorization', `Bearer ${thaoToken}`);
      expect(sqli.status).toBe(400);
      expect(sqli.body.error.code).toBe('VALIDATION_ERROR');
      expect(sqli.body.error.fields).toHaveProperty('bookingId');
    }
  });

  it('R4 confirmed deposit when slots are free transitions booking to BOOKED + DEPOSIT_PAID and creates busy_blocks, jobs, and reminder', async () => {
    const linhToken = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');

    const createRes = await request(app)
      .post('/api/payments')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ bookingId: 'GS-1024', phase: 'deposit', returnPath: '/lich-chup-cua-toi' });
    expect(createRes.status).toBe(201);
    const paymentId = createRes.body.payment.id;

    const signedReturn = signVnpayParams({
      vnp_TmnCode: TEST_VNP_TMN_CODE,
      vnp_TxnRef: paymentId,
      vnp_Amount: '54000000',
      vnp_ResponseCode: '00',
      vnp_TransactionStatus: '00',
      vnp_TransactionNo: '14500001',
      vnp_PayDate: '20261023140500',
    });

    const confirmRes = await request(app)
      .post('/api/payments/vnpay-return')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ params: signedReturn });
    expect(confirmRes.status).toBe(200);
    expect(confirmRes.body.payment.status).toBe('succeeded');
    expect(confirmRes.body.bookingStatus).toBe('BOOKED');
    expect(confirmRes.body.paymentStatus).toBe('DEPOSIT_PAID');
    expect(confirmRes.body.redirectUrl).toContain('/lich-chup-cua-toi');

    // Booking updated
    const bRow = await query('SELECT status, payment_status FROM bookings WHERE id = $1', [
      'GS-1024',
    ]);
    expect(bRow.rows[0]).toEqual({ status: 'BOOKED', payment_status: 'DEPOSIT_PAID' });

    // busy_blocks inserted for Mai (13:00-14:00), Tuan (14:00-16:00), and Room B (14:00-16:00)
    const blocks = await query(
      "SELECT resource_type, resource_id, date, start_time, end_time, kind FROM busy_blocks WHERE booking_id = 'GS-1024' ORDER BY resource_type, resource_id",
    );
    expect(blocks.rows).toEqual([
      {
        resource_type: 'room',
        resource_id: 'room-b',
        date: '2026-10-24',
        start_time: '14:00',
        end_time: '16:00',
        kind: 'BOOKED',
      },
      {
        resource_type: 'staff',
        resource_id: 'u-mai',
        date: '2026-10-24',
        start_time: '13:00',
        end_time: '14:00',
        kind: 'BOOKED',
      },
      {
        resource_type: 'staff',
        resource_id: 'u-tuan',
        date: '2026-10-24',
        start_time: '14:00',
        end_time: '16:00',
        kind: 'BOOKED',
      },
    ]);

    // Staff jobs created for Mai & Tuan
    const jobs = await query(
      "SELECT staff_id, task_type, start_time, end_time, status FROM jobs WHERE booking_id = 'GS-1024' ORDER BY start_time",
    );
    expect(jobs.rows).toEqual([
      {
        staff_id: 'u-mai',
        task_type: 'MAKEUP',
        start_time: '13:00',
        end_time: '14:00',
        status: 'PENDING',
      },
      {
        staff_id: 'u-tuan',
        task_type: 'SHOOT',
        start_time: '14:00',
        end_time: '16:00',
        status: 'PENDING',
      },
    ]);

    // Reminder created for Linh (24h before earliest segment 2026-10-24 13:00)
    const rems = await query(
      "SELECT customer_id, email_status, scheduled_at FROM reminders WHERE booking_id = 'GS-1024'",
    );
    expect(rems.rows).toHaveLength(1);
    expect(rems.rows[0].customer_id).toBe('u-linh');
    expect(rems.rows[0].email_status).toBe('Chờ gửi');
  });

  it('R4 confirmed deposit when a staff or room slot was taken in the meantime returns 409 SLOT_CONFLICT and keeps booking PENDING_DEPOSIT', async () => {
    const linhToken = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');

    const createRes = await request(app)
      .post('/api/payments')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ bookingId: 'GS-1024', phase: 'deposit' });
    expect(createRes.status).toBe(201);
    const paymentId = createRes.body.payment.id;

    // Another booking grabs room-b 15:00-17:00 on 2026-10-24 while Linh is at VNPay
    await upsertBusyBlockFixture({
      id: 'busy-conflict-room-b',
      resourceType: 'room',
      resourceId: 'room-b',
      date: '2026-10-24',
      startTime: '15:00',
      endTime: '17:00',
      kind: 'BOOKED',
      bookingId: null,
      label: 'Booking khác vừa xác nhận Phòng B',
    });

    const signedReturn = signVnpayParams({
      vnp_TmnCode: TEST_VNP_TMN_CODE,
      vnp_TxnRef: paymentId,
      vnp_Amount: '54000000',
      vnp_ResponseCode: '00',
      vnp_TransactionStatus: '00',
      vnp_TransactionNo: '14500002',
    });

    const conflictRes = await request(app)
      .post('/api/payments/vnpay-return')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ params: signedReturn });
    expect(conflictRes.status).toBe(409);
    expect(conflictRes.body.error.code).toBe('SLOT_CONFLICT');
    expect(conflictRes.body.error.message).toBeTruthy();

    // Booking stays PENDING_DEPOSIT / UNPAID; no busy_blocks, jobs, or reminders created for GS-1024
    const bRow = await query("SELECT status, payment_status FROM bookings WHERE id = 'GS-1024'");
    expect(bRow.rows[0]).toEqual({ status: 'PENDING_DEPOSIT', payment_status: 'UNPAID' });

    const pRow = await query('SELECT status, failure_reason FROM payments WHERE id = $1', [
      paymentId,
    ]);
    expect(pRow.rows[0].status).toBe('failed');
    expect(pRow.rows[0].failure_reason).toBeTruthy();

    expect(
      (await query("SELECT COUNT(*)::int AS c FROM busy_blocks WHERE booking_id = 'GS-1024'"))
        .rows[0].c,
    ).toBe(0);
    expect(
      (await query("SELECT COUNT(*)::int AS c FROM jobs WHERE booking_id = 'GS-1024'")).rows[0].c,
    ).toBe(0);
    expect(
      (await query("SELECT COUNT(*)::int AS c FROM reminders WHERE booking_id = 'GS-1024'")).rows[0]
        .c,
    ).toBe(0);
  });

  it('R8 refuses tampered signature and altered amount (400), leaves booking unchanged on cancelled payment, and handles duplicate callback idempotently', async () => {
    const linhToken = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');
    const customer2Token = await loginAs(app, 'customer2@gradstudio.test', 'customer2-demo');

    const first = await request(app)
      .post('/api/payments')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ bookingId: 'GS-1024', phase: 'deposit' });
    expect(first.status).toBe(201);
    const firstId = first.body.payment.id;

    // (a) Missing required VNPay params -> 400 VALIDATION_ERROR
    const missingParams = await request(app)
      .post('/api/payments/vnpay-return')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ params: { vnp_TxnRef: firstId } });
    expect(missingParams.status).toBe(400);
    expect(missingParams.body.error.code).toBe('VALIDATION_ERROR');
    expect(missingParams.body.error.fields).toHaveProperty('vnp_SecureHash');

    // (b) Tampered signature -> 400 INVALID_SIGNATURE, nothing changes
    const badSig = await request(app)
      .post('/api/payments/vnpay-return')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({
        params: {
          vnp_TmnCode: TEST_VNP_TMN_CODE,
          vnp_TxnRef: firstId,
          vnp_Amount: '54000000',
          vnp_ResponseCode: '00',
          vnp_TransactionStatus: '00',
          vnp_SecureHash: '0'.repeat(128),
        },
      });
    expect(badSig.status).toBe(400);
    expect(badSig.body.error.code).toBe('INVALID_SIGNATURE');

    // (c) Altered vnp_Amount (even if re-signed) -> 400 INVALID_SIGNATURE, nothing changes
    const alteredAmount = signVnpayParams({
      vnp_TmnCode: TEST_VNP_TMN_CODE,
      vnp_TxnRef: firstId,
      vnp_Amount: '100000', // 1,000 VND instead of 540,000 VND
      vnp_ResponseCode: '00',
      vnp_TransactionStatus: '00',
    });
    const badAmtRes = await request(app)
      .post('/api/payments/vnpay-return')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ params: alteredAmount });
    expect(badAmtRes.status).toBe(400);
    expect(badAmtRes.body.error.code).toBe('INVALID_SIGNATURE');

    // (d) S4: customer2 cannot submit Linh's valid callback -> 403
    const validForFirst = signVnpayParams({
      vnp_TmnCode: TEST_VNP_TMN_CODE,
      vnp_TxnRef: firstId,
      vnp_Amount: '54000000',
      vnp_ResponseCode: '00',
      vnp_TransactionStatus: '00',
    });
    const c2Submit = await request(app)
      .post('/api/payments/vnpay-return')
      .set('Authorization', `Bearer ${customer2Token}`)
      .send({ params: validForFirst });
    expect(c2Submit.status).toBe(403);

    // (e) Cancelled payment on VNPay (code 24) -> booking unchanged
    const cancelledReturn = signVnpayParams({
      vnp_TmnCode: TEST_VNP_TMN_CODE,
      vnp_TxnRef: firstId,
      vnp_Amount: '54000000',
      vnp_ResponseCode: '24',
      vnp_TransactionStatus: '02',
    });
    const cancelRes = await request(app)
      .post('/api/payments/vnpay-return')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ params: cancelledReturn });
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.payment.status).toBe('cancelled');
    expect(cancelRes.body.bookingStatus).toBe('PENDING_DEPOSIT');
    expect(cancelRes.body.paymentStatus).toBe('UNPAID');

    // (f) New payment session confirmed TWICE with the exact same callback -> idempotent, zero duplicates
    const second = await request(app)
      .post('/api/payments')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ bookingId: 'GS-1024', phase: 'deposit' });
    expect(second.status).toBe(201);
    const secondId = second.body.payment.id;

    const validReturn = signVnpayParams({
      vnp_TmnCode: TEST_VNP_TMN_CODE,
      vnp_TxnRef: secondId,
      vnp_Amount: '54000000',
      vnp_ResponseCode: '00',
      vnp_TransactionStatus: '00',
      vnp_TransactionNo: '14500009',
    });

    const call1 = await request(app)
      .post('/api/payments/vnpay-return')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ params: validReturn });
    expect(call1.status).toBe(200);
    expect(call1.body.bookingStatus).toBe('BOOKED');

    const call2 = await request(app)
      .post('/api/payments/vnpay-return')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ params: validReturn });
    expect(call2.status).toBe(200);
    expect(call2.body.payment.status).toBe('succeeded');
    expect(call2.body.bookingStatus).toBe('BOOKED');
    expect(call2.body.paymentStatus).toBe('DEPOSIT_PAID');

    expect(
      (await query("SELECT COUNT(*)::int AS c FROM busy_blocks WHERE booking_id = 'GS-1024'"))
        .rows[0].c,
    ).toBe(3);
    expect(
      (await query("SELECT COUNT(*)::int AS c FROM jobs WHERE booking_id = 'GS-1024'")).rows[0].c,
    ).toBe(2);
    expect(
      (await query("SELECT COUNT(*)::int AS c FROM reminders WHERE booking_id = 'GS-1024'")).rows[0]
        .c,
    ).toBe(1);
  });

  it('R6 remainder 70% is refused until SHOOT job is DONE and >=1 photo is selected, then marks booking FULLY_PAID', async () => {
    const linhToken = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');

    await upsertBookingFixture({
      id: 'GS-1024',
      customerId: 'u-linh',
      status: 'BOOKED',
      paymentStatus: 'DEPOSIT_PAID',
      totalPrice: 1800000,
      depositAmount: 540000,
      remainingAmount: 1260000,
    });
    await upsertJobFixture({
      id: 'job-1024-shoot',
      bookingId: 'GS-1024',
      taskType: 'SHOOT',
      staffId: 'u-tuan',
      status: 'IN_PROGRESS',
    });
    await upsertPhotoFixture({
      id: 'ph-1024-1',
      bookingId: 'GS-1024',
      selected: false,
    });

    // Neither SHOOT=DONE nor photo selected -> 409 INVALID_STATUS
    const r1 = await request(app)
      .post('/api/payments')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ bookingId: 'GS-1024', phase: 'remainder' });
    expect(r1.status).toBe(409);
    expect(r1.body.error.code).toBe('INVALID_STATUS');

    // SHOOT=DONE, but still 0 photos selected -> 409 INVALID_STATUS
    await query("UPDATE jobs SET status = 'DONE' WHERE id = 'job-1024-shoot'");
    const r2 = await request(app)
      .post('/api/payments')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ bookingId: 'GS-1024', phase: 'remainder' });
    expect(r2.status).toBe(409);
    expect(r2.body.error.code).toBe('INVALID_STATUS');

    // Photo selected, but SHOOT reverted to IN_PROGRESS -> 409 INVALID_STATUS
    await query("UPDATE jobs SET status = 'IN_PROGRESS' WHERE id = 'job-1024-shoot'");
    await query("UPDATE photos SET selected = TRUE WHERE id = 'ph-1024-1'");
    const r3 = await request(app)
      .post('/api/payments')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ bookingId: 'GS-1024', phase: 'remainder' });
    expect(r3.status).toBe(409);
    expect(r3.body.error.code).toBe('INVALID_STATUS');

    // Both SHOOT=DONE and >=1 photo selected -> 201 with server-computed remainingAmount (1260000)
    await query("UPDATE jobs SET status = 'DONE' WHERE id = 'job-1024-shoot'");
    const createRem = await request(app)
      .post('/api/payments')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({
        bookingId: 'GS-1024',
        phase: 'remainder',
        amount: 1,
        returnPath: '/bookings/GS-1024/gallery',
      });
    expect(createRem.status).toBe(201);
    expect(createRem.body.payment.amount).toBe(1260000);

    const signedRem = signVnpayParams({
      vnp_TmnCode: TEST_VNP_TMN_CODE,
      vnp_TxnRef: createRem.body.payment.id,
      vnp_Amount: '126000000',
      vnp_ResponseCode: '00',
      vnp_TransactionStatus: '00',
      vnp_TransactionNo: '14500099',
    });

    const confirmRem = await request(app)
      .post('/api/payments/vnpay-return')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ params: signedRem });
    expect(confirmRem.status).toBe(200);
    expect(confirmRem.body.payment.status).toBe('succeeded');
    expect(confirmRem.body.bookingStatus).toBe('BOOKED');
    expect(confirmRem.body.paymentStatus).toBe('FULLY_PAID');

    // Trying to pay remainder again after FULLY_PAID -> 409 INVALID_STATUS
    const again = await request(app)
      .post('/api/payments')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ bookingId: 'GS-1024', phase: 'remainder' });
    expect(again.status).toBe(409);
    expect(again.body.error.code).toBe('INVALID_STATUS');
  });
});
