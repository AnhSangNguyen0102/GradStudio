import { execFile } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { closePool } from '../src/db/pool.js';
import { seedDatabase } from '../src/db/seed.js';
import { loginAs, upsertBookingFixture, upsertReminderFixture } from './helpers/fixtures.js';

const execFileAsync = promisify(execFile);
const SERVER_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = createApp();

// Accepts every e-mail and keeps nothing: the test reads the result from GET /api/reminders.
function startSmtp() {
  const server = net.createServer((socket) => {
    let inData = false;
    let buffer = '';
    socket.write('220 test\r\n');
    socket.on('data', (chunk) => {
      buffer += chunk;
      for (;;) {
        const end = inData ? '\r\n.\r\n' : '\r\n';
        const at = buffer.indexOf(end);
        if (at === -1) return;
        const line = buffer.slice(0, at).toUpperCase();
        buffer = buffer.slice(at + end.length);
        if (inData) {
          inData = false;
          socket.write('250 OK\r\n');
        } else if (line === 'DATA') {
          inData = true;
          socket.write('354 go\r\n');
        } else if (line === 'QUIT') {
          socket.end('221 bye\r\n');
        } else {
          socket.write('250 OK\r\n');
        }
      }
    });
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

beforeAll(async () => {
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'test-only-jwt-secret-for-reminder-zone-suite';
  }
  await seedDatabase();
  for (const [bookingId, reminderId, scheduledAt] of [
    ['GS-1024', 'rem-due', '2026-10-23T13:30:00+07:00'],
    ['GS-1025', 'rem-later', '2026-10-23T17:00:00+07:00'],
  ]) {
    await upsertBookingFixture({
      id: bookingId,
      customerId: 'u-linh',
      status: 'BOOKED',
      paymentStatus: 'DEPOSIT_PAID',
    });
    await upsertReminderFixture({
      id: reminderId,
      bookingId,
      customerId: 'u-linh',
      scheduledAt,
      emailStatus: 'Chờ gửi',
      sentAt: null,
    });
  }
});

afterAll(async () => {
  await closePool();
});

describe('R9 — APP_NOW is studio time', () => {
  it('R9 APP_NOW=2026-10-23T14:00 means 14:00 in Vietnam, whatever the time zone of the machine', async () => {
    const smtp = await startSmtp();
    try {
      for (const TZ of ['UTC', 'America/New_York']) {
        await execFileAsync(process.execPath, ['src/scripts/send-reminders.js'], {
          cwd: SERVER_DIR,
          env: {
            ...process.env,
            TZ,
            APP_NOW: '2026-10-23T14:00',
            SMTP_HOST: '127.0.0.1',
            SMTP_PORT: String(smtp.address().port),
            SMTP_USER: '',
            SMTP_PASS: '',
          },
        });

        const linh = await loginAs(app, 'linh@gradstudio.test', 'linh-demo');
        const res = await request(app).get('/api/reminders').set('Authorization', `Bearer ${linh}`);
        expect(res.status).toBe(200);
        const statusOf = (id) => res.body.reminders.find((r) => r.id === id).emailStatus;
        expect(statusOf('rem-due')).toBe('Đã gửi');
        expect(statusOf('rem-later')).toBe('Chờ gửi');
      }
    } finally {
      smtp.close();
    }
  });
});
