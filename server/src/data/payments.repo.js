import { query, withTransaction } from '../db/pool.js';
import { buildReminder, insertBookedBlocks, insertJob } from '../lib/booked-records.js';
import { findSegmentConflicts } from '../lib/schedule.js';

function toPaymentSummary(row) {
  return {
    id: row.id,
    bookingId: row.booking_id,
    phase: row.phase,
    amount: Number(row.amount),
    status: row.status,
    gatewayUrl: row.gateway_url,
    returnPath: row.return_path,
    failureReason: row.failure_reason,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    completedAt:
      row.completed_at instanceof Date ? row.completed_at.toISOString() : row.completed_at,
  };
}

function toPaymentDetail(row) {
  return {
    id: row.id,
    bookingId: row.booking_id,
    packageName: row.package_name,
    phase: row.phase,
    amount: Number(row.amount),
    status: row.status,
    bookingStatus: row.booking_status,
    paymentStatus: row.payment_status,
    failureReason: row.failure_reason,
    returnPath: row.return_path,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    completedAt:
      row.completed_at instanceof Date ? row.completed_at.toISOString() : row.completed_at,
  };
}

export async function listPayments({ customerId, bookingId } = {}) {
  const conditions = [];
  const params = [];

  if (customerId) {
    params.push(customerId);
    conditions.push(`b.customer_id = $${params.length}`);
  }
  if (bookingId) {
    params.push(bookingId);
    conditions.push(`p.booking_id = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await query(
    `SELECT p.id, p.booking_id, p.phase, p.amount, p.status, p.gateway_url,
            p.return_path, p.failure_reason, p.created_at, p.completed_at
     FROM payments p
     JOIN bookings b ON b.id = p.booking_id
     ${whereClause}
     ORDER BY p.created_at DESC, p.id ASC`,
    params,
  );
  return rows.map(toPaymentSummary);
}

export async function findPaymentById(id) {
  const { rows } = await query(
    `SELECT
       p.id,
       p.booking_id,
       p.phase,
       p.amount,
       p.status,
       p.gateway_ref,
       p.gateway_url,
       p.return_path,
       p.failure_reason,
       p.created_at,
       p.completed_at,
       b.customer_id,
       b.status AS booking_status,
       b.payment_status,
       b.deposit_amount,
       b.remaining_amount,
       pkg.name AS package_name
     FROM payments p
     JOIN bookings b ON b.id = p.booking_id
     JOIN packages pkg ON pkg.id = b.package_id
     WHERE p.id = $1`,
    [id],
  );
  const row = rows[0];
  if (!row) return null;
  return {
    customerId: row.customer_id,
    expectedAmount:
      row.phase === 'deposit' ? Number(row.deposit_amount) : Number(row.remaining_amount),
    payment: toPaymentDetail(row),
  };
}

export async function findBookingForPayment(bookingId) {
  const { rows } = await query(
    `SELECT
       b.id,
       b.customer_id,
       b.status,
       b.payment_status,
       b.deposit_amount,
       b.remaining_amount,
       b.date,
       b.segments,
       b.shoot_type,
       pkg.name AS package_name,
       cu.name AS customer_name,
       EXISTS (
         SELECT 1 FROM jobs j
         WHERE j.booking_id = b.id AND j.task_type = 'SHOOT' AND j.status = 'DONE'
       ) AS shoot_done,
       (
         SELECT COUNT(*)::int FROM photos ph
         WHERE ph.booking_id = b.id AND ph.selected = TRUE
       ) AS selected_photo_count
     FROM bookings b
     JOIN packages pkg ON pkg.id = b.package_id
     JOIN users cu ON cu.id = b.customer_id
     WHERE b.id = $1`,
    [bookingId],
  );
  const row = rows[0];
  if (!row) return null;
  return {
    id: row.id,
    customerId: row.customer_id,
    status: row.status,
    paymentStatus: row.payment_status,
    depositAmount: Number(row.deposit_amount),
    remainingAmount: Number(row.remaining_amount),
    date: row.date,
    segments: Array.isArray(row.segments) ? row.segments : [],
    shootType: row.shoot_type,
    packageName: row.package_name,
    customerName: row.customer_name,
    shootDone: Boolean(row.shoot_done),
    selectedPhotoCount: Number(row.selected_photo_count) || 0,
  };
}

export async function createPaymentSession({
  id,
  bookingId,
  phase,
  amount,
  gatewayUrl,
  returnPath,
}) {
  const { rows } = await query(
    `INSERT INTO payments (
       id, booking_id, phase, amount, status, gateway_url, return_path
     ) VALUES ($1, $2, $3, $4, 'pending', $5, $6)
     RETURNING id, booking_id, phase, amount, status, gateway_url,
               return_path, failure_reason, created_at, completed_at`,
    [id, bookingId, phase, amount, gatewayUrl, returnPath],
  );
  return toPaymentSummary(rows[0]);
}

export async function confirmDepositPaymentTx({ paymentId, gatewayRef }) {
  return withTransaction(async (client) => {
    const payRes = await client.query('SELECT * FROM payments WHERE id = $1 FOR UPDATE', [
      paymentId,
    ]);
    const pay = payRes.rows[0];
    if (!pay) return { notFound: true };

    const bookRes = await client.query(
      `SELECT b.*, pkg.name AS package_name, cu.name AS customer_name
       FROM bookings b
       JOIN packages pkg ON pkg.id = b.package_id
       JOIN users cu ON cu.id = b.customer_id
       WHERE b.id = $1
       FOR UPDATE OF b`,
      [pay.booking_id],
    );
    const booking = bookRes.rows[0];
    if (!booking) return { notFound: true };

    // R8 idempotency: already confirmed -> return current state without duplicating rows.
    if (pay.status === 'succeeded') {
      return {
        ok: true,
        alreadySucceeded: true,
        bookingStatus: booking.status,
        paymentStatus: booking.payment_status,
        payment: toPaymentDetail({
          ...pay,
          package_name: booking.package_name,
          booking_status: booking.status,
          payment_status: booking.payment_status,
        }),
      };
    }

    if (booking.status !== 'PENDING_DEPOSIT' || booking.payment_status !== 'UNPAID') {
      return {
        invalidStatus: true,
        message: 'Booking này không còn ở trạng thái chờ thanh toán cọc 30%',
      };
    }

    const segments = Array.isArray(booking.segments) ? booking.segments : [];

    // R4: Re-check staff & room availability on busy_blocks inside the transaction. One at a
    // time, so that two deposits confirmed together cannot both find the slot free.
    await client.query('LOCK TABLE busy_blocks IN SHARE ROW EXCLUSIVE MODE');
    const conflicts = await findSegmentConflicts(client, {
      date: booking.date,
      segments,
      excludeBookingId: booking.id,
    });

    if (conflicts.length > 0) {
      const reason = conflicts[0].message;
      await client.query(
        `UPDATE payments
         SET status = 'failed', gateway_ref = $2, failure_reason = $3, completed_at = NOW()
         WHERE id = $1`,
        [pay.id, gatewayRef || null, reason],
      );
      return {
        slotConflict: true,
        message: `${reason}. Vui lòng chọn khung giờ khác hoặc liên hệ studio hỗ trợ.`,
      };
    }

    // Free -> confirm booking, mark payment succeeded, hold slots, assign jobs, schedule reminder.
    await client.query(
      `UPDATE bookings
       SET status = 'BOOKED', payment_status = 'DEPOSIT_PAID', updated_at = NOW()
       WHERE id = $1`,
      [booking.id],
    );

    const updatedPayRes = await client.query(
      `UPDATE payments
       SET status = 'succeeded', gateway_ref = $2, failure_reason = NULL, completed_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [pay.id, gatewayRef || null],
    );
    const updatedPay = updatedPayRes.rows[0];

    const booked = {
      id: booking.id,
      date: booking.date,
      segments,
      shootType: booking.shoot_type,
      customerName: booking.customer_name,
    };
    await insertBookedBlocks(client, booked);

    // Create staff jobs for each assigned segment
    for (let idx = 0; idx < segments.length; idx += 1) {
      const seg = segments[idx];
      if (!seg || !seg.staffId) continue;
      const taskType = seg.type === 'MAKEUP' ? 'makeup' : 'shoot';
      const jobId = `job-${booking.id.toLowerCase()}-${taskType}-${idx + 1}`;
      await insertJob(client, { jobId, booking: booked, seg });
    }

    // Create reminder scheduled settings.reminder_hours_before hours before earliest segment
    const reminder = await buildReminder(client, { booking: booked, segments });
    const remId = `rem-${booking.id.toLowerCase()}-1`;

    await client.query(
      `INSERT INTO reminders (
         id, booking_id, customer_id, booking_title, title, message,
         scheduled_at, channels, email_status, sent_at, read
       ) VALUES ($1, $2, $3, $4, $5, $6, $7::timestamptz, '["in_app", "email"]'::jsonb, 'Chờ gửi', NULL, FALSE)
       ON CONFLICT (id) DO NOTHING`,
      [
        remId,
        booking.id,
        booking.customer_id,
        booking.package_name,
        reminder.title,
        reminder.message,
        reminder.scheduledAt,
      ],
    );

    return {
      ok: true,
      bookingStatus: 'BOOKED',
      paymentStatus: 'DEPOSIT_PAID',
      payment: toPaymentDetail({
        ...updatedPay,
        package_name: booking.package_name,
        booking_status: 'BOOKED',
        payment_status: 'DEPOSIT_PAID',
      }),
    };
  });
}

export async function confirmRemainderPaymentTx({ paymentId, gatewayRef }) {
  return withTransaction(async (client) => {
    const payRes = await client.query('SELECT * FROM payments WHERE id = $1 FOR UPDATE', [
      paymentId,
    ]);
    const pay = payRes.rows[0];
    if (!pay) return { notFound: true };

    const bookRes = await client.query(
      `SELECT b.*, pkg.name AS package_name
       FROM bookings b
       JOIN packages pkg ON pkg.id = b.package_id
       WHERE b.id = $1
       FOR UPDATE OF b`,
      [pay.booking_id],
    );
    const booking = bookRes.rows[0];
    if (!booking) return { notFound: true };

    // R8 idempotency
    if (pay.status === 'succeeded') {
      return {
        ok: true,
        alreadySucceeded: true,
        bookingStatus: booking.status,
        paymentStatus: booking.payment_status,
        payment: toPaymentDetail({
          ...pay,
          package_name: booking.package_name,
          booking_status: booking.status,
          payment_status: booking.payment_status,
        }),
      };
    }

    if (booking.status !== 'BOOKED' || booking.payment_status !== 'DEPOSIT_PAID') {
      return {
        invalidStatus: true,
        message: 'Booking này không ở trạng thái chờ thanh toán 70% còn lại',
      };
    }

    // R6: Re-verify SHOOT job DONE and >= 1 preview photo selected.
    const gateRes = await client.query(
      `SELECT
         EXISTS (
           SELECT 1 FROM jobs j
           WHERE j.booking_id = $1 AND j.task_type = 'SHOOT' AND j.status = 'DONE'
         ) AS shoot_done,
         (
           SELECT COUNT(*)::int FROM photos ph
           WHERE ph.booking_id = $1 AND ph.selected = TRUE
         ) AS selected_count`,
      [booking.id],
    );
    const { shoot_done: shootDone, selected_count: selectedCount } = gateRes.rows[0];
    if (!shootDone || Number(selectedCount) < 1) {
      return {
        invalidStatus: true,
        message:
          'Chỉ có thể thanh toán 70% còn lại sau khi hoàn tất buổi chụp và chọn ít nhất 1 ảnh',
      };
    }

    await client.query(
      `UPDATE bookings
       SET payment_status = 'FULLY_PAID', updated_at = NOW()
       WHERE id = $1`,
      [booking.id],
    );

    const updatedPayRes = await client.query(
      `UPDATE payments
       SET status = 'succeeded', gateway_ref = $2, failure_reason = NULL, completed_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [pay.id, gatewayRef || null],
    );
    const updatedPay = updatedPayRes.rows[0];

    return {
      ok: true,
      bookingStatus: booking.status,
      paymentStatus: 'FULLY_PAID',
      payment: toPaymentDetail({
        ...updatedPay,
        package_name: booking.package_name,
        booking_status: booking.status,
        payment_status: 'FULLY_PAID',
      }),
    };
  });
}

export async function recordUnsuccessfulPayment({ paymentId, status, failureReason, gatewayRef }) {
  return withTransaction(async (client) => {
    const payRes = await client.query('SELECT * FROM payments WHERE id = $1 FOR UPDATE', [
      paymentId,
    ]);
    const pay = payRes.rows[0];
    if (!pay) return { notFound: true };

    const bookRes = await client.query(
      `SELECT b.status, b.payment_status, pkg.name AS package_name
       FROM bookings b
       JOIN packages pkg ON pkg.id = b.package_id
       WHERE b.id = $1`,
      [pay.booking_id],
    );
    const booking = bookRes.rows[0];

    // Never downgrade an already-succeeded payment on out-of-order/duplicate callbacks.
    if (pay.status === 'succeeded') {
      return {
        ok: true,
        bookingStatus: booking.status,
        paymentStatus: booking.payment_status,
        payment: toPaymentDetail({
          ...pay,
          package_name: booking.package_name,
          booking_status: booking.status,
          payment_status: booking.payment_status,
        }),
      };
    }

    const updatedPayRes = await client.query(
      `UPDATE payments
       SET status = $2, gateway_ref = $3, failure_reason = $4, completed_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [pay.id, status, gatewayRef || null, failureReason],
    );
    const updatedPay = updatedPayRes.rows[0];

    return {
      ok: true,
      bookingStatus: booking.status,
      paymentStatus: booking.payment_status,
      payment: toPaymentDetail({
        ...updatedPay,
        package_name: booking.package_name,
        booking_status: booking.status,
        payment_status: booking.payment_status,
      }),
    };
  });
}
