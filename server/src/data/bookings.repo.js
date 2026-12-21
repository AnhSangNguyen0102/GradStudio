import { query, withTransaction } from '../db/pool.js';
import {
  insertBookedBlocks,
  moveJobs,
  moveReminder,
  releaseBookedBlocks,
} from '../lib/booked-records.js';
import { findSegmentConflicts } from '../lib/schedule.js';
import { sameSegments } from '../lib/schedule-input.js';

// The brief's first new booking is GS-1024; later ones count up from the highest number in use.
const FIRST_BOOKING_NUMBER = 1024;

const iso = (v) => (v instanceof Date ? v.toISOString() : v);

const BOOKING_SELECT = `
  SELECT b.*, u.name AS customer_name, p.name AS package_name, p.edited_photos
  FROM bookings b
  JOIN users u ON u.id = b.customer_id
  JOIN packages p ON p.id = b.package_id`;

async function extraNames() {
  const { rows } = await query('SELECT id, name FROM extras');
  return new Map(rows.map((r) => [r.id, r.name]));
}

function toBooking(row, names) {
  const extraIds = Array.isArray(row.extra_ids) ? row.extra_ids : [];
  return {
    id: row.id,
    conversationId: row.conversation_id,
    customerId: row.customer_id,
    customerName: row.customer_name,
    serviceId: row.service_id,
    packageId: row.package_id,
    packageName: row.package_name,
    editedPhotos: row.edited_photos,
    shootType: row.shoot_type,
    extraIds,
    extras: extraIds.map((id) => ({ id, name: names.get(id) || id })),
    date: row.date,
    segments: Array.isArray(row.segments) ? row.segments : [],
    totalPrice: row.total_price,
    depositAmount: row.deposit_amount,
    remainingAmount: row.remaining_amount,
    status: row.status,
    paymentStatus: row.payment_status,
    finalFileUrl: row.final_file_url,
    finalFileNote: row.final_file_note,
    cancelReason: row.cancel_reason,
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

export async function findBookingById(id) {
  const { rows } = await query(`${BOOKING_SELECT} WHERE b.id = $1`, [id]);
  if (!rows[0]) return null;
  return toBooking(rows[0], await extraNames());
}

/**
 * Filters are already checked against allow-lists by the route (S1).
 * customerId limits the list to one customer's bookings (S4).
 */
export async function listBookings({ customerId, status, paymentStatus } = {}) {
  const where = [];
  const params = [];
  if (customerId) {
    params.push(customerId);
    where.push(`b.customer_id = $${params.length}`);
  }
  if (status) {
    params.push(status);
    where.push(`b.status = $${params.length}`);
  }
  if (paymentStatus) {
    params.push(paymentStatus);
    where.push(`b.payment_status = $${params.length}`);
  }
  const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
  const { rows } = await query(
    `${BOOKING_SELECT} ${whereSql} ORDER BY b.date DESC, b.created_at DESC, b.id DESC`,
    params,
  );
  const names = await extraNames();
  return rows.map((row) => toBooking(row, names));
}

export async function isStaffOnBooking(booking, staffId) {
  if (booking.segments.some((seg) => seg && seg.staffId === staffId)) return true;
  const { rows } = await query(
    'SELECT 1 FROM jobs WHERE booking_id = $1 AND staff_id = $2 LIMIT 1',
    [booking.id, staffId],
  );
  return rows.length > 0;
}

/**
 * R2: a booking only from a conversation whose customer accepted the proposal, for exactly
 * the package, day and times that were accepted. Prices come from the package (R3).
 * Returns { notFound } | { alreadyBooked, bookingId } | { notAccepted, message } | { booking }.
 */
export async function createBookingFromConversation({
  conversationId,
  pkg,
  shootType,
  extraIds,
  date,
  segments,
}) {
  const result = await withTransaction(async (client) => {
    const convRes = await client.query(
      'SELECT id, customer_id, status, booking_id FROM conversations WHERE id = $1 FOR UPDATE',
      [conversationId],
    );
    const conv = convRes.rows[0];
    if (!conv) return { notFound: true };
    if (conv.booking_id) return { alreadyBooked: true, bookingId: conv.booking_id };

    const propRes = await client.query(
      `SELECT id, package_id, date, segments, status
       FROM proposals
       WHERE conversation_id = $1
       ORDER BY created_at DESC, id DESC
       LIMIT 1`,
      [conversationId],
    );
    const proposal = propRes.rows[0];
    if (conv.status !== 'AGREED' || !proposal || proposal.status !== 'ACCEPTED') {
      return {
        notAccepted: true,
        message:
          'Không thể tạo booking vì khách hàng chưa đồng ý khung giờ đề xuất trong hội thoại',
      };
    }
    if (
      proposal.package_id !== pkg.id ||
      proposal.date !== date ||
      !sameSegments(segments, proposal.segments)
    ) {
      return {
        notAccepted: true,
        message:
          'Không thể tạo booking vì gói chụp, ngày hoặc khung giờ khác với đề xuất khách hàng đã đồng ý',
      };
    }

    // One booking number at a time.
    await client.query('LOCK TABLE bookings IN SHARE ROW EXCLUSIVE MODE');
    const numRes = await client.query(
      `SELECT COALESCE(MAX(CAST(SUBSTRING(id FROM 4) AS INTEGER)), $1 - 1) + 1 AS next
       FROM bookings
       WHERE id ~ '^GS-[0-9]+$'`,
      [FIRST_BOOKING_NUMBER],
    );
    const id = `GS-${numRes.rows[0].next}`;

    const total = pkg.price;
    const deposit = Math.round(total * 0.3);
    await client.query(
      `INSERT INTO bookings (
         id, conversation_id, proposal_id, customer_id, service_id, package_id, shoot_type,
         extra_ids, date, segments, total_price, deposit_amount, remaining_amount,
         status, payment_status
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10::jsonb, $11, $12, $13,
                 'PENDING_DEPOSIT', 'UNPAID')`,
      [
        id,
        conv.id,
        proposal.id,
        conv.customer_id,
        pkg.serviceId,
        pkg.id,
        shootType,
        JSON.stringify(extraIds),
        date,
        JSON.stringify(segments),
        total,
        deposit,
        total - deposit,
      ],
    );
    // Linked to the conversation; a pending booking holds no slot, so no busy_blocks (R1).
    await client.query(
      'UPDATE conversations SET booking_id = $2, updated_at = NOW() WHERE id = $1',
      [conv.id, id],
    );
    return { id };
  });

  if (!result.id) return result;
  return { booking: await findBookingById(result.id) };
}

async function lockBooking(client, id) {
  const { rows } = await client.query(
    `SELECT b.id, b.status, b.shoot_type, u.name AS customer_name
     FROM bookings b
     JOIN users u ON u.id = b.customer_id
     WHERE b.id = $1
     FOR UPDATE OF b`,
    [id],
  );
  return rows[0] || null;
}

const isClosed = (status) => status === 'COMPLETED' || status === 'CANCELLED';

/**
 * R7: move a booking after the R1 check at the new time, ignoring its own slots.
 * Slots, jobs and the reminder follow only when the booking holds its slot (deposit paid);
 * one in Chờ cọc 30% still holds nothing.
 * Returns { notFound } | { invalidStatus, status } | { conflicts } | { booking }.
 */
export async function rescheduleBooking({ id, date, segments }) {
  const result = await withTransaction(async (client) => {
    const row = await lockBooking(client, id);
    if (!row) return { notFound: true };
    if (isClosed(row.status)) return { invalidStatus: true, status: row.status };

    // Two moves into the same slot at once: the second waits here and then sees the first.
    await client.query('LOCK TABLE busy_blocks IN SHARE ROW EXCLUSIVE MODE');
    const conflicts = await findSegmentConflicts(client, { date, segments, excludeBookingId: id });
    if (conflicts.length > 0) return { conflicts };

    await client.query(
      `UPDATE bookings SET date = $2, segments = $3::jsonb, updated_at = NOW() WHERE id = $1`,
      [id, date, JSON.stringify(segments)],
    );
    if (row.status !== 'PENDING_DEPOSIT') {
      const booking = {
        id,
        date,
        segments,
        shootType: row.shoot_type,
        customerName: row.customer_name,
      };
      await releaseBookedBlocks(client, id);
      await insertBookedBlocks(client, booking);
      await moveJobs(client, { booking, segments });
      await moveReminder(client, { booking, segments });
    }
    return { ok: true };
  });
  return result.ok ? { booking: await findBookingById(id) } : result;
}

/**
 * R7: cancelling frees the people and the room. Jobs and reminders stay as history: the job
 * endpoint and the reminder run both refuse a CANCELLED booking.
 * Returns { notFound } | { invalidStatus, status } | { booking }.
 */
export async function cancelBooking({ id, reason }) {
  const result = await withTransaction(async (client) => {
    const row = await lockBooking(client, id);
    if (!row) return { notFound: true };
    if (isClosed(row.status)) return { invalidStatus: true, status: row.status };

    await client.query(
      `UPDATE bookings SET status = 'CANCELLED', cancel_reason = $2, updated_at = NOW()
       WHERE id = $1`,
      [id, reason],
    );
    await releaseBookedBlocks(client, id);
    return { ok: true };
  });
  return result.ok ? { booking: await findBookingById(id) } : result;
}

/** The final file link, only on a booking in Đã đặt lịch (R6). Never changes its status. */
export async function setDeliveryLink({ id, finalFileUrl, finalFileNote }) {
  const result = await withTransaction(async (client) => {
    const row = await lockBooking(client, id);
    if (!row) return { notFound: true };
    if (row.status !== 'BOOKED') return { invalidStatus: true, status: row.status };

    await client.query(
      `UPDATE bookings SET final_file_url = $2, final_file_note = $3, updated_at = NOW()
       WHERE id = $1`,
      [id, finalFileUrl, finalFileNote],
    );
    return { ok: true };
  });
  return result.ok ? { booking: await findBookingById(id) } : result;
}
