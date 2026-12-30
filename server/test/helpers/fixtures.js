import request from 'supertest';
import { expect } from 'vitest';
import { query } from '../../src/db/pool.js';

export const GS1024_SEGMENTS = [
  {
    type: 'MAKEUP',
    startTime: '13:00',
    endTime: '14:00',
    staffId: 'u-mai',
    staffName: 'Mai',
    roomId: null,
    roomName: null,
  },
  {
    type: 'SHOOT',
    startTime: '14:00',
    endTime: '16:00',
    staffId: 'u-tuan',
    staffName: 'Tuấn',
    roomId: 'room-b',
    roomName: 'Phòng B',
  },
];

export async function loginAs(app, email, password) {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  expect(res.status).toBe(200);
  return res.body.token;
}

export async function upsertBookingFixture(overrides = {}) {
  const b = {
    id: 'GS-1024',
    customerId: 'u-linh',
    serviceId: 'srv-tot-nghiep',
    packageId: 'pkg-tot-nghiep-premium',
    shootType: 'Tốt nghiệp cá nhân',
    extraIds: ['ext-makeup'],
    date: '2026-10-24',
    segments: GS1024_SEGMENTS,
    totalPrice: 1800000,
    depositAmount: 540000,
    remainingAmount: 1260000,
    status: 'BOOKED',
    paymentStatus: 'DEPOSIT_PAID',
    finalFileUrl: null,
    finalFileNote: null,
    cancelReason: null,
    ...overrides,
  };

  await query(
    `INSERT INTO bookings (
       id, customer_id, service_id, package_id, shoot_type, extra_ids,
       date, segments, total_price, deposit_amount, remaining_amount,
       status, payment_status, final_file_url, final_file_note, cancel_reason
     ) VALUES (
       $1, $2, $3, $4, $5, $6::jsonb,
       $7, $8::jsonb, $9, $10, $11,
       $12, $13, $14, $15, $16
     )
     ON CONFLICT (id) DO UPDATE SET
       customer_id = EXCLUDED.customer_id,
       service_id = EXCLUDED.service_id,
       package_id = EXCLUDED.package_id,
       shoot_type = EXCLUDED.shoot_type,
       extra_ids = EXCLUDED.extra_ids,
       date = EXCLUDED.date,
       segments = EXCLUDED.segments,
       total_price = EXCLUDED.total_price,
       deposit_amount = EXCLUDED.deposit_amount,
       remaining_amount = EXCLUDED.remaining_amount,
       status = EXCLUDED.status,
       payment_status = EXCLUDED.payment_status,
       final_file_url = EXCLUDED.final_file_url,
       final_file_note = EXCLUDED.final_file_note,
       cancel_reason = EXCLUDED.cancel_reason`,
    [
      b.id,
      b.customerId,
      b.serviceId,
      b.packageId,
      b.shootType,
      JSON.stringify(b.extraIds),
      b.date,
      JSON.stringify(b.segments),
      b.totalPrice,
      b.depositAmount,
      b.remainingAmount,
      b.status,
      b.paymentStatus,
      b.finalFileUrl,
      b.finalFileNote,
      b.cancelReason,
    ],
  );
  return b;
}

export async function upsertJobFixture(overrides = {}) {
  const j = {
    id: 'job-1024-makeup',
    bookingId: 'GS-1024',
    taskType: 'MAKEUP',
    title: 'Makeup tốt nghiệp — Nguyễn Thùy Linh',
    staffId: 'u-mai',
    date: '2026-10-24',
    startTime: '13:00',
    endTime: '14:00',
    location: 'Khu vực Makeup',
    notes: 'Khách chọn trang điểm nhẹ tông tự nhiên.',
    status: 'PENDING',
    ...overrides,
  };

  await query(
    `INSERT INTO jobs (
       id, booking_id, task_type, title, staff_id, date,
       start_time, end_time, location, notes, status
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     ON CONFLICT (id) DO UPDATE SET
       booking_id = EXCLUDED.booking_id,
       task_type = EXCLUDED.task_type,
       title = EXCLUDED.title,
       staff_id = EXCLUDED.staff_id,
       date = EXCLUDED.date,
       start_time = EXCLUDED.start_time,
       end_time = EXCLUDED.end_time,
       location = EXCLUDED.location,
       notes = EXCLUDED.notes,
       status = EXCLUDED.status`,
    [
      j.id,
      j.bookingId,
      j.taskType,
      j.title,
      j.staffId,
      j.date,
      j.startTime,
      j.endTime,
      j.location,
      j.notes,
      j.status,
    ],
  );
  return j;
}

export async function upsertBusyBlockFixture(overrides = {}) {
  const blk = {
    id: 'busy-mai-oct24',
    resourceType: 'staff',
    resourceId: 'u-mai',
    date: '2026-10-24',
    startTime: '08:00',
    endTime: '12:00',
    kind: 'BUSY',
    bookingId: null,
    label: 'Lịch bận cá nhân của Mai',
    ...overrides,
  };

  await query(
    `INSERT INTO busy_blocks (
       id, resource_type, resource_id, date, start_time, end_time, kind, booking_id, label
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     ON CONFLICT (id) DO UPDATE SET
       resource_type = EXCLUDED.resource_type,
       resource_id = EXCLUDED.resource_id,
       date = EXCLUDED.date,
       start_time = EXCLUDED.start_time,
       end_time = EXCLUDED.end_time,
       kind = EXCLUDED.kind,
       booking_id = EXCLUDED.booking_id,
       label = EXCLUDED.label`,
    [
      blk.id,
      blk.resourceType,
      blk.resourceId,
      blk.date,
      blk.startTime,
      blk.endTime,
      blk.kind,
      blk.bookingId,
      blk.label,
    ],
  );
  return blk;
}

export async function upsertPhotoFixture(overrides = {}) {
  const p = {
    id: 'ph-1024-1',
    bookingId: 'GS-1024',
    url: '/api/bookings/GS-1024/photos/ph-1024-1/file',
    storedFilename: 'seeded-ph-1024-1.png',
    mimeType: 'image/png',
    sizeBytes: 68,
    filename: 'preview-01.png',
    caption: 'Ảnh preview 01',
    selected: false,
    uploadedBy: 'Tuấn',
    ...overrides,
  };

  await query(
    `INSERT INTO photos (
       id, booking_id, url, stored_filename, mime_type, size_bytes,
       filename, caption, selected, uploaded_by
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     ON CONFLICT (id) DO UPDATE SET
       booking_id = EXCLUDED.booking_id,
       url = EXCLUDED.url,
       stored_filename = EXCLUDED.stored_filename,
       mime_type = EXCLUDED.mime_type,
       size_bytes = EXCLUDED.size_bytes,
       filename = EXCLUDED.filename,
       caption = EXCLUDED.caption,
       selected = EXCLUDED.selected,
       uploaded_by = EXCLUDED.uploaded_by`,
    [
      p.id,
      p.bookingId,
      p.url,
      p.storedFilename,
      p.mimeType,
      p.sizeBytes,
      p.filename,
      p.caption,
      p.selected,
      p.uploadedBy,
    ],
  );
  return p;
}

export async function upsertReminderFixture(overrides = {}) {
  const r = {
    id: 'rem-1024-1',
    bookingId: 'GS-1024',
    customerId: 'u-linh',
    bookingTitle: 'Gói Tốt nghiệp Premium',
    title: 'Nhắc lịch chụp ngày 24/10/2026',
    message: 'Lịch chụp Tốt nghiệp cá nhân với Mai, Tuấn tại Phòng B bắt đầu lúc 13:00.',
    scheduledAt: '2026-10-23T13:00:00Z',
    channels: ['in_app', 'email'],
    emailStatus: 'Chờ gửi',
    sentAt: null,
    read: false,
    ...overrides,
  };

  await query(
    `INSERT INTO reminders (
       id, booking_id, customer_id, booking_title, title, message,
       scheduled_at, channels, email_status, sent_at, read
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, $11)
     ON CONFLICT (id) DO UPDATE SET
       booking_id = EXCLUDED.booking_id,
       customer_id = EXCLUDED.customer_id,
       booking_title = EXCLUDED.booking_title,
       title = EXCLUDED.title,
       message = EXCLUDED.message,
       scheduled_at = EXCLUDED.scheduled_at,
       channels = EXCLUDED.channels,
       email_status = EXCLUDED.email_status,
       sent_at = EXCLUDED.sent_at,
       read = EXCLUDED.read`,
    [
      r.id,
      r.bookingId,
      r.customerId,
      r.bookingTitle,
      r.title,
      r.message,
      r.scheduledAt,
      JSON.stringify(r.channels),
      r.emailStatus,
      r.sentAt,
      r.read,
    ],
  );
  return r;
}
