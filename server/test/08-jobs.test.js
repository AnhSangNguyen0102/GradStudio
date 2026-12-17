import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { closePool, query } from '../src/db/pool.js';
import { seedDatabase } from '../src/db/seed.js';
import {
  loginAs,
  upsertBookingFixture,
  upsertJobFixture,
  upsertPhotoFixture,
} from './helpers/fixtures.js';

const app = createApp();

beforeEach(async () => {
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'test-only-jwt-secret-for-jobs-suite';
  }
  await seedDatabase();
  await upsertBookingFixture({ id: 'GS-1024', status: 'BOOKED', paymentStatus: 'DEPOSIT_PAID' });
  await upsertJobFixture({
    id: 'job-1024-makeup',
    bookingId: 'GS-1024',
    taskType: 'MAKEUP',
    title: 'Makeup tốt nghiệp — Nguyễn Thùy Linh',
    staffId: 'u-mai',
    date: '2026-10-24',
    startTime: '13:00',
    endTime: '14:00',
    location: 'Khu vực Makeup',
    status: 'PENDING',
  });
  await upsertJobFixture({
    id: 'job-1024-shoot',
    bookingId: 'GS-1024',
    taskType: 'SHOOT',
    title: 'Chụp tốt nghiệp — Nguyễn Thùy Linh',
    staffId: 'u-tuan',
    date: '2026-10-24',
    startTime: '14:00',
    endTime: '16:00',
    location: 'Phòng B',
    status: 'PENDING',
  });
  await upsertPhotoFixture({ id: 'ph-1024-1', bookingId: 'GS-1024', selected: true });
  await upsertPhotoFixture({ id: 'ph-1024-2', bookingId: 'GS-1024', selected: false });
});

afterAll(async () => {
  await closePool();
});

describe('08-jobs — Staff jobs, S4 ownership checks, and S1 filter validation', () => {
  it('S4 staff3 cannot read or update GS-1024 job while assigned staff and admin can', async () => {
    const maiToken = await loginAs(app, 'mai@gradstudio.test', 'mai-demo');
    const tuanToken = await loginAs(app, 'tuan@gradstudio.test', 'tuan-demo');
    const staff3Token = await loginAs(app, 'staff3@gradstudio.test', 'staff3-demo');
    const linhToken = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');
    const thaoToken = await loginAs(app, 'thao@gradstudio.test', 'thao-demo');

    // Unauthenticated -> 401
    expect((await request(app).get('/api/jobs')).status).toBe(401);
    expect((await request(app).get('/api/jobs/job-1024-makeup')).status).toBe(401);
    expect(
      (await request(app).patch('/api/jobs/job-1024-makeup').send({ status: 'DONE' })).status,
    ).toBe(401);

    // Customer cannot list or read or update staff jobs -> 403
    const linhList = await request(app)
      .get('/api/jobs')
      .set('Authorization', `Bearer ${linhToken}`);
    expect(linhList.status).toBe(403);
    expect(linhList.body.error.code).toBe('FORBIDDEN');

    const linhPatch = await request(app)
      .patch('/api/jobs/job-1024-makeup')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({ status: 'DONE' });
    expect(linhPatch.status).toBe(403);

    // Unassigned staff3 sees empty list and gets 403 on GS-1024 job read & update
    const staff3List = await request(app)
      .get('/api/jobs')
      .set('Authorization', `Bearer ${staff3Token}`);
    expect(staff3List.status).toBe(200);
    expect(staff3List.body.jobs).toEqual([]);

    const staff3Get = await request(app)
      .get('/api/jobs/job-1024-makeup')
      .set('Authorization', `Bearer ${staff3Token}`);
    expect(staff3Get.status).toBe(403);
    expect(staff3Get.body.error.code).toBe('FORBIDDEN');

    const staff3Patch = await request(app)
      .patch('/api/jobs/job-1024-makeup')
      .set('Authorization', `Bearer ${staff3Token}`)
      .send({ status: 'IN_PROGRESS' });
    expect(staff3Patch.status).toBe(403);
    expect(staff3Patch.body.error.code).toBe('FORBIDDEN');

    // Tuan cannot read Mai's job -> 403
    const tuanGetMai = await request(app)
      .get('/api/jobs/job-1024-makeup')
      .set('Authorization', `Bearer ${tuanToken}`);
    expect(tuanGetMai.status).toBe(403);

    // Verify DB state did not change after denied updates
    const beforeRow = await query('SELECT status FROM jobs WHERE id = $1', ['job-1024-makeup']);
    expect(beforeRow.rows[0].status).toBe('PENDING');

    // Assigned staff (Mai) reads and updates her own job -> 200
    const maiGet = await request(app)
      .get('/api/jobs/job-1024-makeup')
      .set('Authorization', `Bearer ${maiToken}`);
    expect(maiGet.status).toBe(200);
    expect(maiGet.body.job).toMatchObject({
      id: 'job-1024-makeup',
      bookingId: 'GS-1024',
      bookingStatus: 'BOOKED',
      customerName: 'Nguyễn Thùy Linh',
      packageName: 'Gói Tốt nghiệp Premium',
      taskType: 'MAKEUP',
      staffId: 'u-mai',
      staffName: 'Mai',
      date: '2026-10-24',
      startTime: '13:00',
      endTime: '14:00',
      location: 'Khu vực Makeup',
      status: 'PENDING',
      selectedPhotoCount: 1,
      previewPhotoCount: 2,
    });

    const maiPatch = await request(app)
      .patch('/api/jobs/job-1024-makeup')
      .set('Authorization', `Bearer ${maiToken}`)
      .send({ status: 'IN_PROGRESS', notes: 'Đã đón khách tại phòng trang điểm.' });
    expect(maiPatch.status).toBe(200);
    expect(maiPatch.body.job.status).toBe('IN_PROGRESS');
    expect(maiPatch.body.job.notes).toBe('Đã đón khách tại phòng trang điểm.');

    // Admin (Thảo) can read and update any job -> 200
    const thaoGet = await request(app)
      .get('/api/jobs/job-1024-shoot')
      .set('Authorization', `Bearer ${thaoToken}`);
    expect(thaoGet.status).toBe(200);
    expect(thaoGet.body.job.staffId).toBe('u-tuan');
  });

  it('GET /api/jobs lists only own jobs for staff and supports filters for admin', async () => {
    const maiToken = await loginAs(app, 'mai@gradstudio.test', 'mai-demo');
    const thaoToken = await loginAs(app, 'thao@gradstudio.test', 'thao-demo');

    const maiList = await request(app)
      .get('/api/jobs')
      .set('Authorization', `Bearer ${maiToken}`);
    expect(maiList.status).toBe(200);
    expect(maiList.body.jobs.map((j) => j.id)).toEqual(['job-1024-makeup']);

    const adminAll = await request(app)
      .get('/api/jobs?bookingId=GS-1024')
      .set('Authorization', `Bearer ${thaoToken}`);
    expect(adminAll.status).toBe(200);
    expect(adminAll.body.jobs.map((j) => j.id).sort()).toEqual([
      'job-1024-makeup',
      'job-1024-shoot',
    ]);

    const adminByStaff = await request(app)
      .get('/api/jobs?staffId=u-tuan&status=PENDING')
      .set('Authorization', `Bearer ${thaoToken}`);
    expect(adminByStaff.status).toBe(200);
    expect(adminByStaff.body.jobs.map((j) => j.id)).toEqual(['job-1024-shoot']);
  });

  it("S1 GET /api/jobs filters reject SQL injection strings (' OR '1'='1, '; DROP TABLE jobs; --) without 500", async () => {
    const thaoToken = await loginAs(app, 'thao@gradstudio.test', 'thao-demo');

    for (const payload of ["' OR '1'='1", "'; DROP TABLE jobs; --"]) {
      const badStatus = await request(app)
        .get('/api/jobs')
        .query({ status: payload })
        .set('Authorization', `Bearer ${thaoToken}`);
      expect(badStatus.status).toBe(400);
      expect(badStatus.body.error.code).toBe('VALIDATION_ERROR');
      expect(badStatus.body.error.fields).toHaveProperty('status');

      const badBooking = await request(app)
        .get('/api/jobs')
        .query({ bookingId: payload })
        .set('Authorization', `Bearer ${thaoToken}`);
      expect(badBooking.status).toBe(400);
      expect(badBooking.body.error.code).toBe('VALIDATION_ERROR');
      expect(badBooking.body.error.fields).toHaveProperty('bookingId');

      const badStaff = await request(app)
        .get('/api/jobs')
        .query({ staffId: payload })
        .set('Authorization', `Bearer ${thaoToken}`);
      expect(badStaff.status).toBe(400);
      expect(badStaff.body.error.code).toBe('VALIDATION_ERROR');
      expect(badStaff.body.error.fields).toHaveProperty('staffId');
    }

    // Valid query still works cleanly afterwards
    const ok = await request(app)
      .get('/api/jobs?status=PENDING')
      .set('Authorization', `Bearer ${thaoToken}`);
    expect(ok.status).toBe(200);
    expect(ok.body.jobs.length).toBeGreaterThanOrEqual(2);
  });

  it('PATCH /api/jobs/:id validates fields (400), returns 404 for unknown id, and refuses non-BOOKED booking (409)', async () => {
    const maiToken = await loginAs(app, 'mai@gradstudio.test', 'mai-demo');

    const badStatus = await request(app)
      .patch('/api/jobs/job-1024-makeup')
      .set('Authorization', `Bearer ${maiToken}`)
      .send({ status: 'XONG_ROI', notes: 'a'.repeat(501) });
    expect(badStatus.status).toBe(400);
    expect(badStatus.body.error.code).toBe('VALIDATION_ERROR');
    expect(badStatus.body.error.fields).toHaveProperty('status');
    expect(badStatus.body.error.fields).toHaveProperty('notes');

    const missing = await request(app)
      .patch('/api/jobs/job-missing')
      .set('Authorization', `Bearer ${maiToken}`)
      .send({ status: 'DONE' });
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('NOT_FOUND');

    // Booking moved to CANCELLED -> updating its job must be refused with 409 INVALID_STATUS
    await query("UPDATE bookings SET status = 'CANCELLED' WHERE id = 'GS-1024'");
    const cancelledRes = await request(app)
      .patch('/api/jobs/job-1024-makeup')
      .set('Authorization', `Bearer ${maiToken}`)
      .send({ status: 'DONE' });
    expect(cancelledRes.status).toBe(409);
    expect(cancelledRes.body.error.code).toBe('INVALID_STATUS');
  });
});
