import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { closePool } from '../src/db/pool.js';
import { seedDatabase } from '../src/db/seed.js';
import {
  GS1024_SEGMENTS,
  loginAs,
  upsertBookingFixture,
  upsertBusyBlockFixture,
  upsertJobFixture,
  upsertReminderFixture,
} from './helpers/fixtures.js';
import {
  STORY_SEGMENTS,
  answerProposal,
  createBooking,
  insertDepositPaidBooking,
  proposeTime,
  startConversation,
} from './helpers/chat-flow.js';

const app = createApp();

let thao;
let linh;
let customer2;
let tuan;
let staff3;

const DAY = '2026-10-24';
const NEXT_DAY = '2026-10-25';
const LINK = 'https://files.gradstudio.test/deliveries/GS-1024-final.zip';

const shoot = (startTime, endTime, staffId = 'u-tuan', roomId = 'room-b') => ({
  type: 'SHOOT',
  startTime,
  endTime,
  staffId,
  roomId,
});
const makeup = (startTime, endTime, staffId = 'u-mai') => ({
  type: 'MAKEUP',
  startTime,
  endTime,
  staffId,
  roomId: null,
});

// Sunday 25/10, one hour later than the story: make-up 14:00–15:00, shoot 15:00–17:00.
const MOVED_SEGMENTS = [makeup('14:00', '15:00'), shoot('15:00', '17:00')];
const MOVE = { date: NEXT_DAY, segments: MOVED_SEGMENTS, reason: 'Khách xin dời sang Chủ nhật.' };
const CANCEL = { reason: 'Khách báo hoãn lịch chụp do trùng lịch thi.' };

function patchBooking(token, id, action, body) {
  const req = request(app).patch(`/api/bookings/${id}/${action}`);
  if (token) req.set('Authorization', `Bearer ${token}`);
  return req.send(body);
}
const reschedule = (token, id, body) => patchBooking(token, id, 'reschedule', body);
const cancel = (token, id, body) => patchBooking(token, id, 'cancel', body);
const addLink = (token, id, body) => patchBooking(token, id, 'delivery-link', body);

async function getBooking(id) {
  const res = await request(app).get(`/api/bookings/${id}`).set('Authorization', `Bearer ${thao}`);
  expect(res.status).toBe(200);
  return res.body.booking;
}

// The R1 check, as the Admin's screen calls it.
async function hasClash(date, segments) {
  const res = await request(app)
    .post('/api/schedule/check')
    .set('Authorization', `Bearer ${thao}`)
    .send({ date, segments });
  expect(res.status).toBe(200);
  return res.body.hasClash;
}

async function jobsFor(token, bookingId) {
  const res = await request(app).get('/api/jobs').set('Authorization', `Bearer ${token}`);
  expect(res.status).toBe(200);
  return res.body.jobs.filter((j) => j.bookingId === bookingId);
}

// GS-1024 as it is after the deposit: slots held, Mai and Tuấn assigned, reminder waiting.
async function bookedStory() {
  await insertDepositPaidBooking({ id: 'GS-1024', date: DAY });
  await upsertJobFixture();
  await upsertJobFixture({
    id: 'job-1024-shoot',
    taskType: 'SHOOT',
    title: 'Chụp tốt nghiệp — Nguyễn Thùy Linh',
    staffId: 'u-tuan',
    startTime: '14:00',
    endTime: '16:00',
    location: 'Phòng B',
  });
  await upsertReminderFixture();
}

// G3–G6 through the API: a booking in Chờ cọc 30%.
async function pendingBooking() {
  const conversation = await startConversation(app, linh);
  const proposal = await proposeTime(app, thao, conversation.id);
  await answerProposal(app, linh, conversation.id, proposal.id, 'ACCEPTED');
  const res = await createBooking(app, thao, conversation.id);
  expect(res.status).toBe(201);
  return res.body.booking;
}

beforeEach(async () => {
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'test-only-jwt-secret-for-booking-changes-suite';
  }
  await seedDatabase();
  await upsertBusyBlockFixture({ id: 'blk-mai-morning' });
  thao = await loginAs(app, 'thao@gradstudio.test', 'thao-demo');
  linh = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');
  customer2 = await loginAs(app, 'customer2@gradstudio.test', 'customer2-demo');
  tuan = await loginAs(app, 'tuan@gradstudio.test', 'tuan-demo');
  staff3 = await loginAs(app, 'staff3@gradstudio.test', 'staff3-demo');
});

afterAll(async () => {
  await closePool();
});

describe('PATCH /api/bookings/:id/reschedule (R7)', () => {
  it('R7 moving a booking to a free time frees the old slot and holds the new one', async () => {
    await bookedStory();
    expect(await hasClash(DAY, STORY_SEGMENTS)).toBe(true);
    expect(await hasClash(NEXT_DAY, MOVED_SEGMENTS)).toBe(false);

    const res = await reschedule(thao, 'GS-1024', MOVE);

    expect(res.status).toBe(200);
    expect(res.body.booking).toMatchObject({
      id: 'GS-1024',
      date: NEXT_DAY,
      status: 'BOOKED',
      paymentStatus: 'DEPOSIT_PAID',
      segments: [
        { ...MOVED_SEGMENTS[0], staffName: 'Mai', roomName: null },
        { ...MOVED_SEGMENTS[1], staffName: 'Tuấn', roomName: 'Phòng B' },
      ],
    });
    expect((await getBooking('GS-1024')).date).toBe(NEXT_DAY);
    expect(await hasClash(DAY, STORY_SEGMENTS)).toBe(false);
    // Person and room are each held at the new time.
    expect(await hasClash(NEXT_DAY, [shoot('15:00', '17:00', 'u-tuan', 'room-a')])).toBe(true);
    expect(await hasClash(NEXT_DAY, [shoot('15:00', '17:00', 'u-staff3', 'room-b')])).toBe(true);
  });

  it('R7 a clash with a person is refused with 409 and names Mai and 08:00–12:00; the booking keeps its time', async () => {
    await bookedStory();

    const res = await reschedule(thao, 'GS-1024', {
      date: DAY,
      segments: [makeup('09:00', '10:00'), shoot('10:00', '12:00')],
      reason: 'Khách xin chụp buổi sáng.',
    });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('SLOT_CONFLICT');
    expect(res.body.error.message).toContain('Mai');
    expect(res.body.error.message).toContain('08:00–12:00');
    expect(await getBooking('GS-1024')).toMatchObject({ date: DAY, segments: GS1024_SEGMENTS });
    expect(await hasClash(DAY, STORY_SEGMENTS)).toBe(true);

    // 12:00 only touches Mai's block, so the same request one step later goes through.
    const ok = await reschedule(thao, 'GS-1024', {
      date: DAY,
      segments: [makeup('12:00', '13:00'), shoot('13:00', '15:00')],
      reason: 'Khách xin chụp sớm hơn.',
    });
    expect(ok.status).toBe(200);
  });

  it('R7 a clash with another booking’s room is refused with 409 and names Phòng B', async () => {
    await bookedStory();
    await insertDepositPaidBooking({
      id: 'GS-1030',
      customerId: 'u-customer2',
      date: NEXT_DAY,
      segments: [
        { ...shoot('10:00', '12:00', 'u-staff3'), staffName: 'Hùng', roomName: 'Phòng B' },
      ],
    });

    const clash = await reschedule(thao, 'GS-1024', {
      ...MOVE,
      segments: [shoot('11:00', '13:00', 'u-tuan', 'room-b')],
    });
    expect(clash.status).toBe(409);
    expect(clash.body.error.code).toBe('SLOT_CONFLICT');
    expect(clash.body.error.message).toContain('Phòng B');
    expect(clash.body.error.message).toContain('10:00–12:00');

    const otherRoom = await reschedule(thao, 'GS-1024', {
      ...MOVE,
      segments: [shoot('11:00', '13:00', 'u-tuan', 'room-a')],
    });
    expect(otherRoom.status).toBe(200);
  });

  it('R7 a booking does not clash with itself when it moves by one hour', async () => {
    await bookedStory();

    const res = await reschedule(thao, 'GS-1024', {
      date: DAY,
      segments: [makeup('14:00', '15:00'), shoot('15:00', '17:00')],
      reason: 'Khách đến muộn một tiếng.',
    });

    expect(res.status).toBe(200);
    expect(res.body.booking.segments.map((s) => s.startTime)).toEqual(['14:00', '15:00']);
  });

  it('R7 a booking in Chờ cọc 30% is checked too, but still holds nothing after it moves', async () => {
    const booking = await pendingBooking();

    const clash = await reschedule(thao, booking.id, {
      date: DAY,
      segments: [makeup('09:00', '10:00'), shoot('10:00', '12:00')],
      reason: 'Khách xin chụp buổi sáng.',
    });
    expect(clash.status).toBe(409);
    expect(clash.body.error.code).toBe('SLOT_CONFLICT');

    const moved = await reschedule(thao, booking.id, MOVE);
    expect(moved.status).toBe(200);
    expect(moved.body.booking).toMatchObject({
      date: NEXT_DAY,
      status: 'PENDING_DEPOSIT',
      paymentStatus: 'UNPAID',
    });
    expect(await hasClash(NEXT_DAY, MOVED_SEGMENTS)).toBe(false);
  });

  it('R7 the staff jobs follow the booking: new times, and a new photographer replaces the old one', async () => {
    await bookedStory();
    expect(await jobsFor(tuan, 'GS-1024')).toHaveLength(1);
    expect(await jobsFor(staff3, 'GS-1024')).toHaveLength(0);

    const res = await reschedule(thao, 'GS-1024', {
      ...MOVE,
      segments: [makeup('14:00', '15:00'), shoot('15:00', '17:00', 'u-staff3', 'room-a')],
    });

    expect(res.status).toBe(200);
    const jobs = await jobsFor(thao, 'GS-1024');
    expect(jobs.map((j) => [j.taskType, j.staffId, j.date, j.startTime, j.endTime]).sort()).toEqual(
      [
        ['MAKEUP', 'u-mai', NEXT_DAY, '14:00', '15:00'],
        ['SHOOT', 'u-staff3', NEXT_DAY, '15:00', '17:00'],
      ],
    );
    expect(await jobsFor(tuan, 'GS-1024')).toHaveLength(0);
    expect(await jobsFor(staff3, 'GS-1024')).toHaveLength(1);
  });

  it('R7 the waiting reminder follows the booking: 24 hours before the new first milestone, naming the new day', async () => {
    await bookedStory();

    const res = await reschedule(thao, 'GS-1024', MOVE);
    expect(res.status).toBe(200);

    const list = await request(app)
      .get('/api/reminders')
      .query({ bookingId: 'GS-1024' })
      .set('Authorization', `Bearer ${linh}`);
    expect(list.status).toBe(200);
    expect(list.body.reminders).toHaveLength(1);
    const [reminder] = list.body.reminders;
    expect(new Date(reminder.scheduledAt).getTime()).toBe(Date.parse('2026-10-24T14:00:00+07:00'));
    expect(reminder.title).toContain('25/10/2026');
    expect(reminder.message).toContain('14:00');
    expect(reminder.emailStatus).toBe('Chờ gửi');
  });

  it('R7 400 for a bad date, no segments, an end before the start or a short reason; nothing moves', async () => {
    await bookedStory();

    for (const [field, change] of [
      ['date', { date: '25-10-2026' }],
      ['segments', { segments: [] }],
      ['segments', { segments: [shoot('16:00', '15:00')] }],
      ['reason', { reason: ' a ' }],
      ['reason', { reason: undefined }],
      ['reason', { reason: 'a'.repeat(501) }],
    ]) {
      const res = await reschedule(thao, 'GS-1024', { ...MOVE, ...change });
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(res.body.error.fields).toHaveProperty(field);
    }
    expect((await getBooking('GS-1024')).date).toBe(DAY);

    const ok = await reschedule(thao, 'GS-1024', MOVE);
    expect(ok.status).toBe(200);
  });

  it('R7 a cancelled or completed booking cannot be moved (409), an unknown one is 404', async () => {
    await bookedStory();
    await upsertBookingFixture({ id: 'GS-1031', status: 'CANCELLED' });
    await upsertBookingFixture({
      id: 'GS-1032',
      status: 'COMPLETED',
      paymentStatus: 'FULLY_PAID',
    });

    for (const id of ['GS-1031', 'GS-1032']) {
      const res = await reschedule(thao, id, MOVE);
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('INVALID_STATUS');
      expect((await getBooking(id)).date).toBe(DAY);
    }
    const missing = await reschedule(thao, 'GS-9999', MOVE);
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('NOT_FOUND');

    const ok = await reschedule(thao, 'GS-1024', MOVE);
    expect(ok.status).toBe(200);
  });

  it('S4 only the Admin moves a booking: 401 without a token, 403 for customers and staff, nothing changes', async () => {
    await bookedStory();

    const anon = await reschedule(null, 'GS-1024', MOVE);
    expect(anon.status).toBe(401);
    for (const token of [linh, customer2, tuan, staff3]) {
      const refused = await reschedule(token, 'GS-1024', MOVE);
      expect(refused.status).toBe(403);
      expect(refused.body.error.code).toBe('FORBIDDEN');
    }
    expect((await getBooking('GS-1024')).date).toBe(DAY);

    const byAdmin = await reschedule(thao, 'GS-1024', MOVE);
    expect(byAdmin.status).toBe(200);
  });
});

describe('PATCH /api/bookings/:id/cancel (R7)', () => {
  it('R7 a cancelled booking frees its people and its room for somebody else', async () => {
    await bookedStory();
    expect(await hasClash(DAY, [makeup('13:00', '14:00')])).toBe(true);
    expect(await hasClash(DAY, [shoot('14:00', '16:00', 'u-tuan', 'room-a')])).toBe(true);
    expect(await hasClash(DAY, [shoot('14:00', '16:00', 'u-staff3', 'room-b')])).toBe(true);

    const res = await cancel(thao, 'GS-1024', CANCEL);

    expect(res.status).toBe(200);
    expect(res.body.booking).toMatchObject({
      id: 'GS-1024',
      status: 'CANCELLED',
      cancelReason: CANCEL.reason,
    });
    expect(await hasClash(DAY, STORY_SEGMENTS)).toBe(false);

    // Another booking can now move into the freed slot.
    await insertDepositPaidBooking({
      id: 'GS-1030',
      customerId: 'u-customer2',
      date: NEXT_DAY,
      segments: [{ ...shoot('10:00', '12:00'), staffName: 'Tuấn', roomName: 'Phòng B' }],
    });
    const moved = await reschedule(thao, 'GS-1030', {
      date: DAY,
      segments: [shoot('14:00', '16:00')],
      reason: 'Có chỗ trống ngày thứ Bảy.',
    });
    expect(moved.status).toBe(200);

    // Mai's own busy block is not touched.
    expect(await hasClash(DAY, [makeup('09:00', '10:00')])).toBe(true);
  });

  it('R7 the staff can no longer work on a cancelled booking’s job (409)', async () => {
    await bookedStory();
    const res = await cancel(thao, 'GS-1024', CANCEL);
    expect(res.status).toBe(200);

    const update = await request(app)
      .patch('/api/jobs/job-1024-shoot')
      .set('Authorization', `Bearer ${tuan}`)
      .send({ status: 'DONE' });
    expect(update.status).toBe(409);
    expect(update.body.error.code).toBe('INVALID_STATUS');
  });

  it('R7 a booking in Chờ cọc 30% can be cancelled, and its deposit can no longer be paid (409)', async () => {
    const booking = await pendingBooking();

    const res = await cancel(thao, booking.id, CANCEL);
    expect(res.status).toBe(200);
    expect(res.body.booking.status).toBe('CANCELLED');

    const pay = await request(app)
      .post('/api/payments')
      .set('Authorization', `Bearer ${linh}`)
      .send({ bookingId: booking.id, phase: 'deposit', returnPath: '/lich-chup-cua-toi' });
    expect(pay.status).toBe(409);
    expect((await getBooking(booking.id)).paymentStatus).toBe('UNPAID');
  });

  it('R7 400 for a missing or too short reason, 409 for a second cancel or a completed booking, 404 for an unknown one', async () => {
    await bookedStory();
    await upsertBookingFixture({
      id: 'GS-1032',
      status: 'COMPLETED',
      paymentStatus: 'FULLY_PAID',
    });

    for (const body of [{}, { reason: '' }, { reason: '  bận ' }, { reason: 'a'.repeat(501) }]) {
      const res = await cancel(thao, 'GS-1024', body);
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(res.body.error.fields).toHaveProperty('reason');
    }
    expect((await getBooking('GS-1024')).status).toBe('BOOKED');

    const first = await cancel(thao, 'GS-1024', CANCEL);
    expect(first.status).toBe(200);
    const again = await cancel(thao, 'GS-1024', { reason: 'Lý do khác hẳn.' });
    expect(again.status).toBe(409);
    expect(again.body.error.code).toBe('INVALID_STATUS');
    expect((await getBooking('GS-1024')).cancelReason).toBe(CANCEL.reason);

    const completed = await cancel(thao, 'GS-1032', CANCEL);
    expect(completed.status).toBe(409);
    expect((await getBooking('GS-1032')).status).toBe('COMPLETED');
    const missing = await cancel(thao, 'GS-9999', CANCEL);
    expect(missing.status).toBe(404);
  });

  it('S4 only the Admin cancels: 401 without a token, 403 for customers and staff, nothing changes', async () => {
    await bookedStory();

    const anon = await cancel(null, 'GS-1024', CANCEL);
    expect(anon.status).toBe(401);
    for (const token of [linh, customer2, tuan, staff3]) {
      const refused = await cancel(token, 'GS-1024', CANCEL);
      expect(refused.status).toBe(403);
      expect(refused.body.error.code).toBe('FORBIDDEN');
    }
    expect((await getBooking('GS-1024')).status).toBe('BOOKED');

    const byAdmin = await cancel(thao, 'GS-1024', CANCEL);
    expect(byAdmin.status).toBe(200);
  });

  it('S1 SQL strings in the reason are kept as plain text, and in the booking id give 404', async () => {
    await bookedStory();
    const reason = "'; DROP TABLE bookings; --";

    const badId = await cancel(thao, encodeURIComponent("' OR '1'='1"), CANCEL);
    expect(badId.status).toBe(404);
    expect((await getBooking('GS-1024')).status).toBe('BOOKED');

    const res = await cancel(thao, 'GS-1024', { reason });
    expect(res.status).toBe(200);
    expect((await getBooking('GS-1024')).cancelReason).toBe(reason);
  });
});

describe('PATCH /api/bookings/:id/delivery-link (R6)', () => {
  it('R6 the Admin adds the final file link to a booking in Đã đặt lịch and its customer sees it', async () => {
    await bookedStory();

    const res = await addLink(thao, 'GS-1024', {
      finalFileUrl: LINK,
      finalFileNote: 'Đủ 30 ảnh chỉnh sửa.',
      // Not this endpoint's business: adding a link never completes or pays a booking.
      status: 'COMPLETED',
      paymentStatus: 'FULLY_PAID',
    });

    expect(res.status).toBe(200);
    expect(res.body.booking).toMatchObject({
      id: 'GS-1024',
      status: 'BOOKED',
      paymentStatus: 'DEPOSIT_PAID',
      finalFileUrl: LINK,
      finalFileNote: 'Đủ 30 ảnh chỉnh sửa.',
    });
    const seen = await request(app)
      .get('/api/bookings/GS-1024')
      .set('Authorization', `Bearer ${linh}`);
    expect(seen.status).toBe(200);
    expect(seen.body.booking.finalFileUrl).toBe(LINK);
  });

  it('R6 no link before the deposit or after a cancellation (409); an unknown booking is 404', async () => {
    await bookedStory();
    await upsertBookingFixture({
      id: 'GS-1033',
      status: 'PENDING_DEPOSIT',
      paymentStatus: 'UNPAID',
    });
    await upsertBookingFixture({ id: 'GS-1031', status: 'CANCELLED' });

    for (const id of ['GS-1033', 'GS-1031']) {
      const res = await addLink(thao, id, { finalFileUrl: LINK });
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('INVALID_STATUS');
      expect((await getBooking(id)).finalFileUrl).toBeNull();
    }
    const missing = await addLink(thao, 'GS-9999', { finalFileUrl: LINK });
    expect(missing.status).toBe(404);

    const ok = await addLink(thao, 'GS-1024', { finalFileUrl: LINK });
    expect(ok.status).toBe(200);
  });

  it('G10 only an https:// link up to 500 characters is accepted (400), nothing is stored otherwise', async () => {
    await bookedStory();

    for (const finalFileUrl of [
      undefined,
      '',
      'not-a-valid-url',
      'http://files.gradstudio.test/a.zip',
      'javascript:alert(1)',
      `https://files.gradstudio.test/${'a'.repeat(500)}`,
    ]) {
      const res = await addLink(thao, 'GS-1024', { finalFileUrl });
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(res.body.error.fields).toHaveProperty('finalFileUrl');
    }
    const longNote = await addLink(thao, 'GS-1024', {
      finalFileUrl: LINK,
      finalFileNote: 'a'.repeat(501),
    });
    expect(longNote.status).toBe(400);
    expect(longNote.body.error.fields).toHaveProperty('finalFileNote');
    expect((await getBooking('GS-1024')).finalFileUrl).toBeNull();

    const ok = await addLink(thao, 'GS-1024', { finalFileUrl: LINK });
    expect(ok.status).toBe(200);
  });

  it('S4 only the Admin adds a link: 401 without a token, 403 for customers and staff, nothing changes', async () => {
    await bookedStory();

    const anon = await addLink(null, 'GS-1024', { finalFileUrl: LINK });
    expect(anon.status).toBe(401);
    for (const token of [linh, customer2, tuan, staff3]) {
      const refused = await addLink(token, 'GS-1024', { finalFileUrl: LINK });
      expect(refused.status).toBe(403);
      expect(refused.body.error.code).toBe('FORBIDDEN');
    }
    expect((await getBooking('GS-1024')).finalFileUrl).toBeNull();

    const byAdmin = await addLink(thao, 'GS-1024', { finalFileUrl: LINK });
    expect(byAdmin.status).toBe(200);
  });
});

describe('The server decides the money (R3)', () => {
  const FORGED = {
    totalPrice: 1000,
    price: 1000,
    depositAmount: 300,
    remainingAmount: 700,
    status: 'COMPLETED',
    paymentStatus: 'FULLY_PAID',
  };
  const STORY_MONEY = { totalPrice: 1800000, depositAmount: 540000, remainingAmount: 1260000 };

  it('R3 a new booking takes 1.800.000 / 540.000 / 1.260.000 from the package, whatever the request sends', async () => {
    const conversation = await startConversation(app, linh);
    const proposal = await proposeTime(app, thao, conversation.id, FORGED);
    expect(proposal).toMatchObject({ ...STORY_MONEY, status: 'PENDING' });
    await answerProposal(app, linh, conversation.id, proposal.id, 'ACCEPTED');

    const res = await createBooking(app, thao, conversation.id, FORGED);

    expect(res.status).toBe(201);
    const expected = { ...STORY_MONEY, status: 'PENDING_DEPOSIT', paymentStatus: 'UNPAID' };
    expect(res.body.booking).toMatchObject(expected);
    expect(await getBooking(res.body.booking.id)).toMatchObject(expected);
  });

  it('R3 moving a booking ignores a price or status sent with the request', async () => {
    await bookedStory();

    const res = await reschedule(thao, 'GS-1024', { ...MOVE, ...FORGED });

    expect(res.status).toBe(200);
    expect(await getBooking('GS-1024')).toMatchObject({
      ...STORY_MONEY,
      date: NEXT_DAY,
      status: 'BOOKED',
      paymentStatus: 'DEPOSIT_PAID',
    });
  });
});
