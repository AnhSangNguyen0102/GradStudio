import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { closePool, query } from '../src/db/pool.js';
import { loginAs } from './helpers/fixtures.js';
import { STORY_SEGMENTS } from './helpers/chat-flow.js';

// The state `npm run seed` leaves behind: the brief's example story, which the examples in
// docs/api/ and the checks in BACKEND.md start from.
const execFileAsync = promisify(execFile);
const SERVER_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = createApp();

let uploadDir;
let previousUploadDir;

const runSeed = () =>
  execFileAsync(process.execPath, ['src/db/seed.js'], { cwd: SERVER_DIR, env: process.env });

beforeAll(() => {
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'test-only-jwt-secret-for-story-suite';
  }
  previousUploadDir = process.env.UPLOAD_DIR;
  uploadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gradstudio-story-test-'));
  process.env.UPLOAD_DIR = uploadDir;
});

beforeEach(async () => {
  await runSeed();
});

afterAll(async () => {
  if (previousUploadDir === undefined) {
    delete process.env.UPLOAD_DIR;
  } else {
    process.env.UPLOAD_DIR = previousUploadDir;
  }
  fs.rmSync(uploadDir, { recursive: true, force: true });
  await closePool();
});

const get = (url, token) => request(app).get(url).set('Authorization', `Bearer ${token}`);

const PROPOSAL = {
  packageId: 'pkg-tot-nghiep-premium',
  shootType: 'Tốt nghiệp cá nhân',
  extraIds: ['ext-makeup'],
  date: '2026-10-24',
  segments: STORY_SEGMENTS,
};

describe('npm run seed — the example story', () => {
  it('Seed gives the same story on an empty and on an already-seeded database', async () => {
    const tables = [
      'conversations',
      'proposals',
      'messages',
      'bookings',
      'busy_blocks',
      'payments',
      'reminders',
      'jobs',
      'photos',
    ];
    const snapshot = async () => {
      const state = {};
      for (const table of tables) {
        // Table names come from the list above, never from a request.
        state[table] = (await query(`SELECT * FROM ${table} ORDER BY id`)).rows;
      }
      state.files = fs.readdirSync(uploadDir).sort();
      return state;
    };

    const first = await snapshot();
    expect(first.conversations.map((c) => c.id)).toEqual(
      expect.arrayContaining(['conv-linh-01', 'conv-ngoc-01']),
    );
    expect(first.bookings.map((b) => b.id)).toEqual(['GS-1021', 'GS-1022', 'GS-1023']);

    // A leftover from a demo walk must not survive the next seed.
    await query("UPDATE bookings SET status = 'CANCELLED' WHERE id = 'GS-1023'");
    await runSeed();
    expect(await snapshot()).toEqual(first);
  });

  it('S4 each seeded person sees only their own part of the story', async () => {
    const linh = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');
    const customer2 = await loginAs(app, 'customer2@gradstudio.test', 'customer2-demo');
    const tuan = await loginAs(app, 'tuan@gradstudio.test', 'tuan-demo');
    const staff3 = await loginAs(app, 'staff3@gradstudio.test', 'staff3-demo');

    expect((await get('/api/bookings/GS-1023', linh)).body.booking).toMatchObject({
      status: 'BOOKED',
      paymentStatus: 'FULLY_PAID',
      totalPrice: 690000,
      depositAmount: 207000,
      remainingAmount: 483000,
      finalFileUrl: null,
    });
    expect((await get('/api/bookings', customer2)).body.bookings.map((b) => b.id)).toEqual([
      'GS-1021',
    ]);
    expect((await get('/api/bookings/GS-1023', customer2)).status).toBe(403);
    expect((await get('/api/conversations/conv-linh-01', customer2)).status).toBe(403);
    expect((await get('/api/jobs/job-1023-shoot', tuan)).status).toBe(200);
    expect((await get('/api/jobs/job-1023-shoot', staff3)).status).toBe(403);

    const photo = await get('/api/bookings/GS-1023/photos/ph-1023-1/file', linh);
    expect(photo.status).toBe(200);
    expect(photo.headers['content-type']).toBe('image/webp');
    expect(photo.body.length).toBeGreaterThan(1000);
  });

  it('R1 the seed keeps Mai busy 08:00–12:00 on Oct 24 and leaves the afternoon free', async () => {
    const thao = await loginAs(app, 'thao@gradstudio.test', 'thao-demo');
    const check = (segments) =>
      request(app)
        .post('/api/schedule/check')
        .set('Authorization', `Bearer ${thao}`)
        .send({ date: '2026-10-24', segments });

    const morning = await check([
      { type: 'MAKEUP', startTime: '09:00', endTime: '10:00', staffId: 'u-mai', roomId: null },
    ]);
    expect(morning.body.hasClash).toBe(true);
    expect(morning.body.conflicts[0]).toMatchObject({
      resourceName: 'Mai',
      busyStart: '08:00',
      busyEnd: '12:00',
    });

    const afternoon = await check(STORY_SEGMENTS);
    expect(afternoon.status).toBe(200);
    expect(afternoon.body.hasClash).toBe(false);
  });

  it('Seed lists people and rooms in the order of the contract: Mai, Tuấn and Phòng B first', async () => {
    const thao = await loginAs(app, 'thao@gradstudio.test', 'thao-demo');
    const superadmin = await loginAs(app, 'superadmin@gradstudio.test', 'superadmin-demo');

    const day = await get('/api/schedule?date=2026-10-24', thao);
    expect(day.status).toBe(200);
    expect(day.body.staff.map((s) => s.id)).toEqual(['u-mai', 'u-tuan', 'u-staff3']);
    expect(day.body.rooms.map((r) => r.id)).toEqual(['room-b', 'room-a']);

    const accounts = await get('/api/admin/accounts?role=staff', superadmin);
    expect(accounts.status).toBe(200);
    expect(accounts.body.accounts.map((a) => a.id)).toEqual(['u-mai', 'u-tuan', 'u-staff3']);
  });

  it('R2 a proposal id follows its conversation, so the story reaches GS-1024 by API alone', async () => {
    const thao = await loginAs(app, 'thao@gradstudio.test', 'thao-demo');
    const linh = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');
    const propose = () =>
      request(app)
        .post('/api/conversations/conv-linh-01/proposals')
        .set('Authorization', `Bearer ${thao}`)
        .send(PROPOSAL);
    const answer = (proposalId, decision) =>
      request(app)
        .patch(`/api/conversations/conv-linh-01/proposals/${proposalId}`)
        .set('Authorization', `Bearer ${linh}`)
        .send({ decision });
    const book = () =>
      request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${thao}`)
        .send({ conversationId: 'conv-linh-01', ...PROPOSAL });

    const first = await propose();
    expect(first.status).toBe(201);
    expect(first.body.proposal.id).toBe('prop-linh-01');
    expect((await answer('prop-linh-01', 'DECLINED')).status).toBe(200);
    expect((await book()).status).toBe(409);

    const second = await propose();
    expect(second.status).toBe(201);
    expect(second.body.proposal.id).toBe('prop-linh-01-2');
    expect((await answer('prop-linh-01-2', 'ACCEPTED')).body.canCreateBooking).toBe(true);

    const booking = await book();
    expect(booking.status).toBe(201);
    expect(booking.body.booking).toMatchObject({ id: 'GS-1024', status: 'PENDING_DEPOSIT' });
  });

  it('R6 receiving the photos completes the booking and its conversation', async () => {
    const thao = await loginAs(app, 'thao@gradstudio.test', 'thao-demo');
    const linh = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');
    const receive = () =>
      request(app)
        .post('/api/bookings/GS-1023/receive')
        .set('Authorization', `Bearer ${linh}`)
        .send({});
    const statusOf = async () =>
      (await get('/api/conversations/conv-linh-prev', linh)).body.conversation.status;

    expect((await receive()).status).toBe(409);
    expect(await statusOf()).toBe('AGREED');

    const link = await request(app)
      .patch('/api/bookings/GS-1023/delivery-link')
      .set('Authorization', `Bearer ${thao}`)
      .send({ finalFileUrl: 'https://files.gradstudio.test/deliveries/GS-1023-final.zip' });
    expect(link.status).toBe(200);

    const done = await receive();
    expect(done.status).toBe(200);
    expect(done.body.booking.status).toBe('COMPLETED');
    expect(await statusOf()).toBe('DONE');
  });
});
