import { execFile } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { closePool, query } from '../src/db/pool.js';
import { seedDatabase } from '../src/db/seed.js';
import { loginAs, upsertBookingFixture, upsertReminderFixture } from './helpers/fixtures.js';

const execFileAsync = promisify(execFile);
const SERVER_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = createApp();

/**
 * Minimal in-process SMTP sink so R9 tests send real SMTP traffic via nodemailer
 * without requiring an external mail server or network access.
 */
function startLocalSmtpSink() {
  const messages = [];
  const server = net.createServer((socket) => {
    let buffer = '';
    let inData = false;
    let current = { from: '', to: [], raw: '' };

    socket.write('220 localhost ESMTP gradstudio-test\r\n');

    socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');

      while (buffer.length > 0) {
        if (inData) {
          const endIdx = buffer.indexOf('\r\n.\r\n');
          if (endIdx === -1) break;
          current.raw += buffer.slice(0, endIdx);
          buffer = buffer.slice(endIdx + 5);
          inData = false;
          messages.push({ ...current });
          current = { from: '', to: [], raw: '' };
          socket.write('250 OK message accepted\r\n');
          continue;
        }

        const lineEnd = buffer.indexOf('\r\n');
        if (lineEnd === -1) break;
        const line = buffer.slice(0, lineEnd);
        buffer = buffer.slice(lineEnd + 2);
        const upper = line.toUpperCase();

        if (upper.startsWith('EHLO')) {
          socket.write('250-localhost\r\n250 SIZE 10485760\r\n');
        } else if (upper.startsWith('HELO')) {
          socket.write('250 localhost\r\n');
        } else if (upper.startsWith('MAIL FROM:')) {
          current.from = line.slice('MAIL FROM:'.length).trim();
          socket.write('250 OK\r\n');
        } else if (upper.startsWith('RCPT TO:')) {
          current.to.push(line.slice('RCPT TO:'.length).trim());
          socket.write('250 OK\r\n');
        } else if (upper === 'DATA') {
          inData = true;
          socket.write('354 End data with <CR><LF>.<CR><LF>\r\n');
        } else if (upper === 'RSET') {
          current = { from: '', to: [], raw: '' };
          socket.write('250 OK\r\n');
        } else if (upper === 'QUIT') {
          socket.write('221 Bye\r\n');
          socket.end();
        } else {
          socket.write('250 OK\r\n');
        }
      }
    });
  });

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        port,
        messages,
        close: () => new Promise((done) => server.close(() => done())),
      });
    });
  });
}

function decodeMimeMessage(raw) {
  const sep = raw.indexOf('\r\n\r\n');
  if (sep === -1) return raw;
  const headers = raw.slice(0, sep);
  let body = raw.slice(sep + 4);

  if (/content-transfer-encoding:\s*base64/i.test(headers)) {
    body = Buffer.from(body.replace(/\s+/g, ''), 'base64').toString('utf8');
  } else if (/content-transfer-encoding:\s*quoted-printable/i.test(headers)) {
    const cleaned = body.replace(/=\r?\n/g, '');
    const bytes = [];
    for (let i = 0; i < cleaned.length; i += 1) {
      if (cleaned[i] === '=' && /^[0-9a-fA-F]{2}$/.test(cleaned.slice(i + 1, i + 3))) {
        bytes.push(Number.parseInt(cleaned.slice(i + 1, i + 3), 16));
        i += 2;
      } else {
        bytes.push(cleaned.charCodeAt(i));
      }
    }
    body = Buffer.from(bytes).toString('utf8');
  }

  return `${headers}\n\n${body}`;
}

beforeEach(async () => {
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'test-only-jwt-secret-for-reminders-suite';
  }
  await seedDatabase();
  await upsertBookingFixture({
    id: 'GS-1024',
    customerId: 'u-linh',
    status: 'BOOKED',
    paymentStatus: 'DEPOSIT_PAID',
  });
  await upsertBookingFixture({
    id: 'GS-1021',
    customerId: 'u-customer2',
    serviceId: 'srv-chan-dung',
    packageId: 'pkg-chan-dung-cv',
    shootType: 'Chân dung / CV',
    extraIds: [],
    totalPrice: 690000,
    depositAmount: 207000,
    remainingAmount: 483000,
    status: 'BOOKED',
    paymentStatus: 'DEPOSIT_PAID',
  });

  await upsertReminderFixture({
    id: 'rem-1024-1',
    bookingId: 'GS-1024',
    customerId: 'u-linh',
    bookingTitle: 'Gói Tốt nghiệp Premium',
    title: 'Nhắc lịch chụp ngày 24/10/2026',
    message: 'Lịch chụp Tốt nghiệp cá nhân (GS-1024) với Mai, Tuấn tại Phòng B bắt đầu lúc 13:00.',
    scheduledAt: '2026-10-23T13:00:00Z',
    emailStatus: 'Chờ gửi',
    sentAt: null,
    read: false,
  });
  await upsertReminderFixture({
    id: 'rem-1021-1',
    bookingId: 'GS-1021',
    customerId: 'u-customer2',
    bookingTitle: 'Gói Chân dung / CV',
    title: 'Nhắc lịch chụp ngày 25/10/2026',
    message: 'Lịch chụp Chân dung / CV (GS-1021) tại Phòng B bắt đầu lúc 09:00.',
    scheduledAt: '2026-10-24T09:00:00Z',
    emailStatus: 'Đã gửi',
    sentAt: '2026-10-24T09:00:05Z',
    read: false,
  });
});

afterAll(async () => {
  await closePool();
});

describe('07-reminders — Ownership (S4), S1 filtering, and R9 SMTP reminder dispatch', () => {
  it('S4 enforces customer ownership, admin read-all, staff/superadmin 403, and owner-only mark-as-read', async () => {
    const linhToken = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');
    const customer2Token = await loginAs(app, 'customer2@gradstudio.test', 'customer2-demo');
    const thaoToken = await loginAs(app, 'thao@gradstudio.test', 'thao-demo');
    const maiToken = await loginAs(app, 'mai@gradstudio.test', 'mai-demo');
    const superadminToken = await loginAs(app, 'superadmin@gradstudio.test', 'superadmin-demo');

    // Unauthenticated -> 401
    expect((await request(app).get('/api/reminders')).status).toBe(401);
    expect((await request(app).patch('/api/reminders/rem-1024-1/read').send({})).status).toBe(401);

    // Staff & superadmin -> 403
    for (const token of [maiToken, superadminToken]) {
      const denied = await request(app)
        .get('/api/reminders')
        .set('Authorization', `Bearer ${token}`);
      expect(denied.status).toBe(403);
      expect(denied.body.error.code).toBe('FORBIDDEN');
    }

    // Linh sees only her reminder
    const linhList = await request(app)
      .get('/api/reminders')
      .set('Authorization', `Bearer ${linhToken}`);
    expect(linhList.status).toBe(200);
    expect(linhList.body.reminders.map((r) => r.id)).toEqual(['rem-1024-1']);
    expect(linhList.body.reminders[0]).toMatchObject({
      id: 'rem-1024-1',
      bookingId: 'GS-1024',
      bookingTitle: 'Gói Tốt nghiệp Premium',
      channels: ['in_app', 'email'],
      emailStatus: 'Chờ gửi',
      sentAt: null,
      read: false,
    });

    // customer2 sees only their own reminder
    const c2List = await request(app)
      .get('/api/reminders')
      .set('Authorization', `Bearer ${customer2Token}`);
    expect(c2List.status).toBe(200);
    expect(c2List.body.reminders.map((r) => r.id)).toEqual(['rem-1021-1']);

    // Admin sees all reminders and can filter by bookingId
    const adminAll = await request(app)
      .get('/api/reminders')
      .set('Authorization', `Bearer ${thaoToken}`);
    expect(adminAll.status).toBe(200);
    expect(adminAll.body.reminders.map((r) => r.id).sort()).toEqual(['rem-1021-1', 'rem-1024-1']);

    const adminFiltered = await request(app)
      .get('/api/reminders?bookingId=GS-1024')
      .set('Authorization', `Bearer ${thaoToken}`);
    expect(adminFiltered.status).toBe(200);
    expect(adminFiltered.body.reminders.map((r) => r.id)).toEqual(['rem-1024-1']);

    // customer2 and admin cannot mark Linh's reminder as read -> 403
    for (const token of [customer2Token, thaoToken]) {
      const deniedRead = await request(app)
        .patch('/api/reminders/rem-1024-1/read')
        .set('Authorization', `Bearer ${token}`)
        .send({});
      expect(deniedRead.status).toBe(403);
      expect(deniedRead.body.error.code).toBe('FORBIDDEN');
    }

    // DB unchanged after denied attempts
    const beforeRow = await query('SELECT read FROM reminders WHERE id = $1', ['rem-1024-1']);
    expect(beforeRow.rows[0].read).toBe(false);

    // Owner Linh marks her reminder as read -> 200
    const okRead = await request(app)
      .patch('/api/reminders/rem-1024-1/read')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({});
    expect(okRead.status).toBe(200);
    expect(okRead.body.reminder).toMatchObject({
      id: 'rem-1024-1',
      bookingId: 'GS-1024',
      read: true,
    });

    // Missing reminder -> 404
    const missing = await request(app)
      .patch('/api/reminders/rem-not-found/read')
      .set('Authorization', `Bearer ${linhToken}`)
      .send({});
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('NOT_FOUND');
  });

  it("S1 GET /api/reminders?bookingId= rejects SQL injection strings (' OR '1'='1, '; DROP TABLE reminders; --)", async () => {
    const thaoToken = await loginAs(app, 'thao@gradstudio.test', 'thao-demo');

    for (const payload of ["' OR '1'='1", "'; DROP TABLE reminders; --"]) {
      const res = await request(app)
        .get('/api/reminders')
        .query({ bookingId: payload })
        .set('Authorization', `Bearer ${thaoToken}`);
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(res.body.error.fields).toHaveProperty('bookingId');
    }

    const ok = await request(app)
      .get('/api/reminders?bookingId=GS-1024')
      .set('Authorization', `Bearer ${thaoToken}`);
    expect(ok.status).toBe(200);
    expect(ok.body.reminders).toHaveLength(1);
  });

  it('R9 treats APP_NOW without an offset as Vietnam time on a UTC server', async () => {
    const token = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');
    // 20 hours before 24 Oct at 13:00 in Vietnam.
    await upsertReminderFixture({ scheduledAt: '2026-10-23T17:00:00+07:00' });
    const smtp = await startLocalSmtpSink();
    const dispatch = (now) =>
      execFileAsync(process.execPath, ['src/scripts/send-reminders.js'], {
        cwd: SERVER_DIR,
        env: {
          ...process.env,
          TZ: 'UTC',
          APP_NOW: now,
          SMTP_HOST: '127.0.0.1',
          SMTP_PORT: String(smtp.port),
          SMTP_USER: '',
          SMTP_PASS: '',
          MAIL_FROM: 'no-reply@gradstudio.test',
        },
      });
    try {
      await dispatch('2026-10-23T14:00');
      expect(smtp.messages).toHaveLength(0);
      await dispatch('2026-10-23T17:00:00');
      expect(smtp.messages).toHaveLength(1);

      const res = await request(app)
        .get('/api/reminders?bookingId=GS-1024')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.reminders[0].sentAt).toBe('2026-10-23T10:00:00.000Z');
    } finally {
      await smtp.close();
    }
  });

  it('R9 sends due reminder e-mails via SMTP using APP_NOW, prevents duplicates on re-run, and skips CANCELLED bookings', async () => {
    const linhToken = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');

    // Future reminder (not due at APP_NOW=2026-10-23T14:00:00Z)
    await upsertBookingFixture({
      id: 'GS-1023',
      customerId: 'u-linh',
      serviceId: 'srv-chan-dung',
      packageId: 'pkg-chan-dung-cv',
      status: 'BOOKED',
      paymentStatus: 'DEPOSIT_PAID',
    });
    await upsertReminderFixture({
      id: 'rem-future-1',
      bookingId: 'GS-1023',
      customerId: 'u-linh',
      scheduledAt: '2026-10-24T09:00:00Z',
      emailStatus: 'Chờ gửi',
      sentAt: null,
    });

    // Cancelled booking with a due reminder -> must NEVER be e-mailed
    await upsertBookingFixture({
      id: 'GS-1025',
      customerId: 'u-linh',
      status: 'CANCELLED',
      paymentStatus: 'DEPOSIT_PAID',
      cancelReason: 'Khách hủy lịch trước buổi chụp',
    });
    await upsertReminderFixture({
      id: 'rem-cancel-1',
      bookingId: 'GS-1025',
      customerId: 'u-linh',
      title: 'Nhắc lịch booking đã hủy',
      message: 'Booking GS-1025 đã hủy không được gửi email.',
      scheduledAt: '2026-10-23T12:00:00Z',
      emailStatus: 'Chờ gửi',
      sentAt: null,
    });

    const smtp = await startLocalSmtpSink();
    try {
      const dispatchEnv = {
        ...process.env,
        APP_NOW: '2026-10-23T14:00:00Z',
        SMTP_HOST: '127.0.0.1',
        SMTP_PORT: String(smtp.port),
        SMTP_USER: '',
        SMTP_PASS: '',
        MAIL_FROM: 'no-reply@gradstudio.test',
      };

      // Run #1: only rem-1024-1 is due and for a non-CANCELLED booking
      await execFileAsync(process.execPath, ['src/scripts/send-reminders.js'], {
        cwd: SERVER_DIR,
        env: dispatchEnv,
      });

      expect(smtp.messages).toHaveLength(1);
      const sentMail = smtp.messages[0];
      expect(sentMail.to.join(' ')).toContain('linh@gradstudio.test');
      const decoded = decodeMimeMessage(sentMail.raw);
      expect(decoded).toContain('GS-1024');
      expect(decoded).toContain('13:00');
      expect(decoded).toContain('Phòng B');

      // Verify GET /api/reminders reflects the dispatched reminder
      const linhRes = await request(app)
        .get('/api/reminders?bookingId=GS-1024')
        .set('Authorization', `Bearer ${linhToken}`);
      expect(linhRes.status).toBe(200);
      expect(linhRes.body.reminders).toHaveLength(1);
      expect(linhRes.body.reminders[0].emailStatus).toBe('Đã gửi');
      expect(typeof linhRes.body.reminders[0].sentAt).toBe('string');

      // Future and cancelled reminders remain unsent
      const otherRows = await query(
        "SELECT id, email_status, sent_at FROM reminders WHERE id IN ('rem-future-1', 'rem-cancel-1') ORDER BY id",
      );
      const byId = Object.fromEntries(otherRows.rows.map((r) => [r.id, r]));
      expect(byId['rem-future-1'].sent_at).toBeNull();
      expect(byId['rem-cancel-1'].sent_at).toBeNull();

      // Run #2 (idempotency): re-running at the same APP_NOW sends ZERO duplicate e-mails
      await execFileAsync(process.execPath, ['src/scripts/send-reminders.js'], {
        cwd: SERVER_DIR,
        env: dispatchEnv,
      });
      expect(smtp.messages).toHaveLength(1);
    } finally {
      await smtp.close();
    }
  });
});
