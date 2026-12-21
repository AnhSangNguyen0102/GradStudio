import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { closePool } from '../src/db/pool.js';
import { seedDatabase } from '../src/db/seed.js';
import { loginAs, upsertBookingFixture, upsertBusyBlockFixture } from './helpers/fixtures.js';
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

// The 09:00 request from the brief: make-up with Mai, then the shoot with Tuấn in Phòng B.
const NINE_AM_SEGMENTS = [
  { type: 'MAKEUP', startTime: '09:00', endTime: '10:00', staffId: 'u-mai', roomId: null },
  { type: 'SHOOT', startTime: '10:00', endTime: '12:00', staffId: 'u-tuan', roomId: 'room-b' },
];

function check(token, body) {
  return request(app)
    .post('/api/schedule/check')
    .set('Authorization', `Bearer ${token}`)
    .send(body);
}

beforeEach(async () => {
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'test-only-jwt-secret-for-schedule-suite';
  }
  await seedDatabase();
  // Mai is busy 08:00–12:00 on 2026-10-24 (staff busy block; no API creates one).
  await upsertBusyBlockFixture({
    id: 'blk-mai-morning',
    label: 'Mai bận lịch trang điểm ngoại cảnh (08:00–12:00)',
  });
  thao = await loginAs(app, 'thao@gradstudio.test', 'thao-demo');
  linh = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');
});

afterAll(async () => {
  await closePool();
});

describe('POST /api/schedule/check', () => {
  it('R1 make-up with Mai at 09:00 clashes with her 08:00–12:00 busy block and offers 13:00–14:00 with Mai and 14:00–16:00 with Tuấn in Phòng B', async () => {
    const res = await check(thao, {
      date: '2026-10-24',
      segments: NINE_AM_SEGMENTS,
      excludeBookingId: null,
    });

    expect(res.status).toBe(200);
    expect(res.body.hasClash).toBe(true);
    expect(typeof res.body.summary).toBe('string');
    expect(res.body.summary).toContain('Mai');

    const maiConflict = res.body.conflicts.find(
      (c) => c.resourceType === 'staff' && c.resourceId === 'u-mai',
    );
    expect(maiConflict).toMatchObject({
      requestedStart: '09:00',
      requestedEnd: '10:00',
      busyStart: '08:00',
      busyEnd: '12:00',
    });
    expect(maiConflict.reason).toContain('Mai');
    // Tuấn and Phòng B are free in the morning: only Mai clashes.
    expect(res.body.conflicts).toHaveLength(1);

    const storySuggestion = res.body.suggestions.find((s) =>
      s.segments.some(
        (seg) => seg.type === 'MAKEUP' && seg.staffId === 'u-mai' && seg.startTime === '13:00',
      ),
    );
    expect(storySuggestion).toBeDefined();
    expect(storySuggestion.date).toBe('2026-10-24');
    expect(storySuggestion.segments).toEqual([
      expect.objectContaining({
        type: 'MAKEUP',
        startTime: '13:00',
        endTime: '14:00',
        staffId: 'u-mai',
        roomId: null,
      }),
      expect.objectContaining({
        type: 'SHOOT',
        startTime: '14:00',
        endTime: '16:00',
        staffId: 'u-tuan',
        roomId: 'room-b',
        roomName: 'Phòng B',
      }),
    ]);
    expect(storySuggestion.label).toEqual(expect.any(String));
  });

  it('R1 suggestions skip the 12:00–13:00 lunch break, so the first one for 09:00 is the story’s 13:00 make-up', async () => {
    const res = await check(thao, { date: '2026-10-24', segments: NINE_AM_SEGMENTS });

    expect(res.status).toBe(200);
    expect(res.body.hasClash).toBe(true);
    expect(res.body.suggestions.length).toBeGreaterThan(0);
    expect(res.body.suggestions[0].date).toBe('2026-10-24');
    expect(
      res.body.suggestions[0].segments.map(({ type, startTime, endTime, staffId, roomId }) => ({
        type,
        startTime,
        endTime,
        staffId,
        roomId,
      })),
    ).toEqual(STORY_SEGMENTS);

    // No suggested segment overlaps 12:00–13:00 (a.start < b.end && b.start < a.end).
    for (const suggestion of res.body.suggestions) {
      for (const seg of suggestion.segments) {
        expect(seg.startTime < '13:00' && '12:00' < seg.endTime).toBe(false);
      }
    }
  });

  it('R1 every suggested slot is itself free when checked again', async () => {
    const res = await check(thao, { date: '2026-10-24', segments: NINE_AM_SEGMENTS });
    expect(res.status).toBe(200);
    expect(res.body.suggestions.length).toBeGreaterThan(0);

    for (const suggestion of res.body.suggestions) {
      const again = await check(thao, {
        date: suggestion.date,
        segments: suggestion.segments.map(({ type, startTime, endTime, staffId, roomId }) => ({
          type,
          startTime,
          endTime,
          staffId,
          roomId,
        })),
      });
      expect(again.status).toBe(200);
      expect(again.body.hasClash).toBe(false);
    }
  });

  it('R1 make-up 13:00–14:00 with Mai and shoot 14:00–16:00 with Tuấn in Phòng B is free', async () => {
    const res = await check(thao, { date: '2026-10-24', segments: STORY_SEGMENTS });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ hasClash: false, conflicts: [], suggestions: [] });
    expect(typeof res.body.summary).toBe('string');
  });

  it('R1 ranges that only touch do not clash (Mai 12:00–13:00 after her 08:00–12:00 block)', async () => {
    const res = await check(thao, {
      date: '2026-10-24',
      segments: [
        { type: 'MAKEUP', startTime: '12:00', endTime: '13:00', staffId: 'u-mai', roomId: null },
      ],
    });

    expect(res.status).toBe(200);
    expect(res.body.hasClash).toBe(false);
  });

  it('R1 Mai busy on 2026-10-24 does not block Mai on another day', async () => {
    const res = await check(thao, {
      date: '2026-10-25',
      segments: NINE_AM_SEGMENTS,
    });

    expect(res.status).toBe(200);
    expect(res.body.hasClash).toBe(false);
  });

  it('R1 a booking in Đã đặt lịch blocks its photographer and its room', async () => {
    await insertDepositPaidBooking({ id: 'GS-1024', date: '2026-10-24' });

    // Same photographer (Tuấn) in another room: person clash.
    const person = await check(thao, {
      date: '2026-10-24',
      segments: [
        {
          type: 'SHOOT',
          startTime: '15:00',
          endTime: '17:00',
          staffId: 'u-tuan',
          roomId: 'room-a',
        },
      ],
    });
    expect(person.status).toBe(200);
    expect(person.body.hasClash).toBe(true);
    expect(person.body.conflicts).toEqual([
      expect.objectContaining({
        resourceType: 'staff',
        resourceId: 'u-tuan',
        busyStart: '14:00',
        busyEnd: '16:00',
      }),
    ]);

    // Another photographer (staff3) in the same room (Phòng B): room clash.
    const room = await check(thao, {
      date: '2026-10-24',
      segments: [
        {
          type: 'SHOOT',
          startTime: '15:00',
          endTime: '17:00',
          staffId: 'u-staff3',
          roomId: 'room-b',
        },
      ],
    });
    expect(room.status).toBe(200);
    expect(room.body.hasClash).toBe(true);
    expect(room.body.conflicts).toEqual([
      expect.objectContaining({
        resourceType: 'room',
        resourceId: 'room-b',
        busyStart: '14:00',
        busyEnd: '16:00',
      }),
    ]);

    // Another photographer in another room at the same time is free.
    const free = await check(thao, {
      date: '2026-10-24',
      segments: [
        {
          type: 'SHOOT',
          startTime: '15:00',
          endTime: '17:00',
          staffId: 'u-staff3',
          roomId: 'room-a',
        },
      ],
    });
    expect(free.status).toBe(200);
    expect(free.body.hasClash).toBe(false);
  });

  it('R1 excludeBookingId ignores the booking being moved', async () => {
    await insertDepositPaidBooking({ id: 'GS-1024', date: '2026-10-24' });

    const res = await check(thao, {
      date: '2026-10-24',
      segments: [
        {
          type: 'SHOOT',
          startTime: '15:00',
          endTime: '17:00',
          staffId: 'u-tuan',
          roomId: 'room-b',
        },
      ],
      excludeBookingId: 'GS-1024',
    });

    expect(res.status).toBe(200);
    expect(res.body.hasClash).toBe(false);
  });

  it('R1 a booking in Chờ cọc 30% does not hold its people or room', async () => {
    // Walk G3–G6 through the API so the booking is created the way the app creates it.
    const conversation = await startConversation(app, linh);
    const proposal = await proposeTime(app, thao, conversation.id);
    const accepted = await answerProposal(app, linh, conversation.id, proposal.id, 'ACCEPTED');
    expect(accepted.status).toBe(200);
    const created = await createBooking(app, thao, conversation.id);
    expect(created.status).toBe(201);
    expect(created.body.booking.status).toBe('PENDING_DEPOSIT');

    const res = await check(thao, { date: '2026-10-24', segments: STORY_SEGMENTS });

    expect(res.status).toBe(200);
    expect(res.body.hasClash).toBe(false);
    expect(res.body.conflicts).toEqual([]);
  });

  it('R1 400 when the end time is not after the start time', async () => {
    const res = await check(thao, {
      date: '2026-10-24',
      segments: [
        {
          type: 'SHOOT',
          startTime: '16:00',
          endTime: '14:00',
          staffId: 'u-tuan',
          roomId: 'room-b',
        },
      ],
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.fields).toHaveProperty('segments');
  });

  it('R1 400 for a bad date and for an empty segment list', async () => {
    const badDate = await check(thao, { date: '24-10-2026', segments: STORY_SEGMENTS });
    expect(badDate.status).toBe(400);
    expect(badDate.body.error.fields).toHaveProperty('date');

    const empty = await check(thao, { date: '2026-10-24', segments: [] });
    expect(empty.status).toBe(400);
    expect(empty.body.error.fields).toHaveProperty('segments');
  });

  it('R1 S4 only the Admin checks clashes: 401 without a token, 403 for a customer', async () => {
    const anon = await request(app)
      .post('/api/schedule/check')
      .send({ date: '2026-10-24', segments: STORY_SEGMENTS });
    expect(anon.status).toBe(401);

    const customer = await check(linh, { date: '2026-10-24', segments: STORY_SEGMENTS });
    expect(customer.status).toBe(403);

    const admin = await check(thao, { date: '2026-10-24', segments: STORY_SEGMENTS });
    expect(admin.status).toBe(200);
  });
});

describe('GET /api/schedule', () => {
  it('R1 the day view lists Mai busy 08:00–12:00 and the Đã đặt lịch segments, not the Chờ cọc 30% ones', async () => {
    await insertDepositPaidBooking({ id: 'GS-1024', date: '2026-10-24' });
    // A pending booking: the row only, no held blocks.
    await upsertBookingFixture({
      id: 'GS-1030',
      date: '2026-10-24',
      status: 'PENDING_DEPOSIT',
      paymentStatus: 'UNPAID',
      segments: [
        {
          type: 'SHOOT',
          startTime: '16:00',
          endTime: '17:00',
          staffId: 'u-staff3',
          roomId: 'room-a',
        },
      ],
    });

    const res = await request(app)
      .get('/api/schedule?date=2026-10-24')
      .set('Authorization', `Bearer ${thao}`);

    expect(res.status).toBe(200);
    expect(res.body.date).toBe('2026-10-24');
    expect(res.body.staff.map((s) => s.id)).toEqual(expect.arrayContaining(['u-mai', 'u-tuan']));
    expect(res.body.rooms.map((r) => r.id)).toEqual(expect.arrayContaining(['room-a', 'room-b']));

    expect(res.body.blocks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          resourceType: 'staff',
          resourceId: 'u-mai',
          startTime: '08:00',
          endTime: '12:00',
          kind: 'BUSY',
        }),
        expect.objectContaining({
          resourceType: 'room',
          resourceId: 'room-b',
          startTime: '14:00',
          endTime: '16:00',
          kind: 'BOOKED',
          bookingId: 'GS-1024',
        }),
      ]),
    );
    expect(res.body.blocks.some((b) => b.bookingId === 'GS-1030')).toBe(false);
  });

  it('R1 400 for a bad date, 403 for a customer', async () => {
    const bad = await request(app)
      .get('/api/schedule?date=24-10-2026')
      .set('Authorization', `Bearer ${thao}`);
    expect(bad.status).toBe(400);
    expect(bad.body.error.fields).toHaveProperty('date');

    const customer = await request(app)
      .get('/api/schedule?date=2026-10-24')
      .set('Authorization', `Bearer ${linh}`);
    expect(customer.status).toBe(403);
  });
});
