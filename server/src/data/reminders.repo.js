import { query } from '../db/pool.js';

function toReminder(row) {
  return {
    id: row.id,
    bookingId: row.booking_id,
    bookingTitle: row.booking_title,
    title: row.title,
    message: row.message,
    scheduledAt:
      row.scheduled_at instanceof Date ? row.scheduled_at.toISOString() : row.scheduled_at,
    channels: Array.isArray(row.channels) ? row.channels : ['in_app', 'email'],
    emailStatus: row.email_status,
    sentAt: row.sent_at instanceof Date ? row.sent_at.toISOString() : row.sent_at,
    read: Boolean(row.read),
  };
}

export async function listReminders({ customerId, bookingId } = {}) {
  const conditions = [];
  const params = [];

  if (customerId) {
    params.push(customerId);
    conditions.push(`r.customer_id = $${params.length}`);
  }
  if (bookingId) {
    params.push(bookingId);
    conditions.push(`r.booking_id = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await query(
    `SELECT r.id, r.booking_id, r.booking_title, r.title, r.message,
            r.scheduled_at, r.channels, r.email_status, r.sent_at, r.read
     FROM reminders r
     ${whereClause}
     ORDER BY r.scheduled_at DESC, r.id ASC`,
    params,
  );
  return rows.map(toReminder);
}

export async function findReminderById(id) {
  const { rows } = await query(
    `SELECT r.id, r.booking_id, r.customer_id, r.booking_title, r.title, r.message,
            r.scheduled_at, r.channels, r.email_status, r.sent_at, r.read
     FROM reminders r
     WHERE r.id = $1`,
    [id],
  );
  const row = rows[0];
  if (!row) return null;
  return {
    customerId: row.customer_id,
    reminder: toReminder(row),
  };
}

export async function markReminderRead(id) {
  const { rows } = await query(
    `UPDATE reminders
     SET read = TRUE
     WHERE id = $1
     RETURNING id, booking_id, booking_title, title, message,
               scheduled_at, channels, email_status, sent_at, read`,
    [id],
  );
  return rows[0] ? toReminder(rows[0]) : null;
}

/**
 * R9: Find unsent reminders whose scheduled_at <= referenceNow,
 * always joining bookings to skip CANCELLED bookings (even if cancelled after creation).
 */
export async function findDueRemindersForDispatch(referenceNowIso) {
  const { rows } = await query(
    `SELECT
       r.id,
       r.booking_id,
       r.booking_title,
       r.title,
       r.message,
       r.scheduled_at,
       b.date AS booking_date,
       b.segments AS booking_segments,
       u.name AS customer_name,
       u.email AS customer_email
     FROM reminders r
     JOIN bookings b ON b.id = r.booking_id
     JOIN users u ON u.id = r.customer_id
     WHERE r.scheduled_at <= $1::timestamptz
       AND r.sent_at IS NULL
       AND r.email_status <> 'Đã gửi'
       AND b.status <> 'CANCELLED'
     ORDER BY r.scheduled_at ASC, r.id ASC`,
    [referenceNowIso],
  );
  return rows.map((row) => ({
    id: row.id,
    bookingId: row.booking_id,
    bookingTitle: row.booking_title,
    title: row.title,
    message: row.message,
    scheduledAt:
      row.scheduled_at instanceof Date ? row.scheduled_at.toISOString() : row.scheduled_at,
    bookingDate: row.booking_date,
    bookingSegments: Array.isArray(row.booking_segments) ? row.booking_segments : [],
    customerName: row.customer_name,
    customerEmail: row.customer_email,
  }));
}

export async function markReminderEmailSent(id, sentAtIso) {
  await query(
    `UPDATE reminders
     SET email_status = 'Đã gửi', sent_at = $2::timestamptz
     WHERE id = $1`,
    [id, sentAtIso],
  );
}

export async function markReminderEmailFailed(id) {
  await query(
    `UPDATE reminders
     SET email_status = 'Gửi lỗi'
     WHERE id = $1`,
    [id],
  );
}
