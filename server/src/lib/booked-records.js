// What a booking in Đã đặt lịch owns besides its own row: held slots, staff jobs and the
// customer's reminder. Written when the deposit succeeds (R4) and moved with the booking (R7).
// Every function takes the `pg` client of the caller's transaction.
import { randomUUID } from 'node:crypto';
import { buildBookedBlocksForBooking } from './schedule.js';
import { displayDate } from './schedule-input.js';

const byStart = (a, b) => String(a.startTime).localeCompare(String(b.startTime));

export async function insertBookedBlocks(client, booking) {
  for (const blk of buildBookedBlocksForBooking(booking)) {
    await client.query(
      `INSERT INTO busy_blocks (
         id, resource_type, resource_id, date, start_time, end_time, kind, booking_id, label
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (id) DO NOTHING`,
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
  }
}

export async function releaseBookedBlocks(client, bookingId) {
  await client.query('DELETE FROM busy_blocks WHERE booking_id = $1', [bookingId]);
}

const taskTypeOf = (seg) => (seg.type === 'MAKEUP' ? 'MAKEUP' : 'SHOOT');
const locationOf = (seg) =>
  seg.roomName || (seg.type === 'MAKEUP' ? 'Khu vực Makeup' : 'GradStudio');

/** booking: { id, date, shootType, customerName } */
export async function insertJob(client, { jobId, booking, seg }) {
  const taskType = taskTypeOf(seg);
  const what = taskType === 'MAKEUP' ? 'Makeup' : 'Chụp';
  await client.query(
    `INSERT INTO jobs (
       id, booking_id, task_type, title, staff_id, date,
       start_time, end_time, location, notes, status
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, '', 'PENDING')
     ON CONFLICT (id) DO NOTHING`,
    [
      jobId,
      booking.id,
      taskType,
      `${what} ${booking.shootType} — ${booking.customerName}`,
      seg.staffId,
      booking.date,
      seg.startTime,
      seg.endTime,
      locationOf(seg),
    ],
  );
}

/**
 * R7: the jobs follow the new segments. A job keeps its id, notes and status while the same
 * person does it; given to somebody else it starts again as PENDING.
 */
export async function moveJobs(client, { booking, segments }) {
  const { rows: jobs } = await client.query(
    `SELECT id, task_type FROM jobs WHERE booking_id = $1 ORDER BY date, start_time, id FOR UPDATE`,
    [booking.id],
  );
  const left = [...jobs];
  for (const seg of [...segments].sort(byStart)) {
    const idx = left.findIndex((j) => j.task_type === taskTypeOf(seg));
    if (idx === -1) {
      const jobId = `job-${booking.id.toLowerCase()}-${randomUUID()}`;
      await insertJob(client, { jobId, booking, seg });
      continue;
    }
    const [job] = left.splice(idx, 1);
    await client.query(
      `UPDATE jobs
       SET status = CASE WHEN staff_id = $2 THEN status ELSE 'PENDING' END,
           staff_id = $2, date = $3, start_time = $4, end_time = $5, location = $6,
           updated_at = NOW()
       WHERE id = $1`,
      [job.id, seg.staffId, booking.date, seg.startTime, seg.endTime, locationOf(seg)],
    );
  }
  if (left.length > 0) {
    await client.query('DELETE FROM jobs WHERE id = ANY($1::text[])', [left.map((j) => j.id)]);
  }
}

/**
 * The reminder's time and text: `settings.reminder_hours_before` hours before the earliest
 * segment, studio time (+07:00).
 */
export async function buildReminder(client, { booking, segments }) {
  const { rows } = await client.query('SELECT reminder_hours_before FROM settings WHERE id = 1');
  const hoursBefore = Number(rows[0]?.reminder_hours_before) || 24;

  const sorted = [...segments].filter((s) => s && s.startTime).sort(byStart);
  const firstStart = sorted[0]?.startTime || '09:00';
  const start = new Date(`${booking.date}T${firstStart}:00+07:00`);
  const staffNames = [...new Set(sorted.map((s) => s.staffName).filter(Boolean))].join(', ');
  const roomNames = [...new Set(sorted.map((s) => s.roomName).filter(Boolean))].join(', ');

  return {
    scheduledAt: new Date(start.getTime() - hoursBefore * 60 * 60 * 1000).toISOString(),
    title: `Nhắc lịch chụp ngày ${displayDate(booking.date)}`,
    message: `Lịch chụp ${booking.shootType} (${booking.id})${staffNames ? ` với ${staffNames}` : ''} tại ${roomNames || 'GradStudio'} bắt đầu lúc ${firstStart}.`,
  };
}

/** R7: the reminder names the new time, and is sent (again) for it. */
export async function moveReminder(client, { booking, segments }) {
  const reminder = await buildReminder(client, { booking, segments });
  await client.query(
    `UPDATE reminders
     SET title = $2, message = $3, scheduled_at = $4::timestamptz,
         email_status = 'Chờ gửi', sent_at = NULL, read = FALSE
     WHERE booking_id = $1`,
    [booking.id, reminder.title, reminder.message, reminder.scheduledAt],
  );
}
