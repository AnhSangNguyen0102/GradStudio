import { query, withTransaction } from '../db/pool.js';

function toPhoto(row) {
  return {
    id: row.id,
    bookingId: row.booking_id,
    url: `/api/bookings/${row.booking_id}/photos/${row.id}/file`,
    filename: row.filename,
    caption: row.caption ?? '',
    selected: Boolean(row.selected),
    uploadedBy: row.uploaded_by,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

export async function findBookingForPhotos(bookingId) {
  const { rows } = await query(
    `SELECT
       b.id,
       b.customer_id,
       b.status,
       b.payment_status,
       b.remaining_amount,
       b.final_file_url,
       b.final_file_note,
       b.segments,
       p.name AS package_name,
       p.edited_photos
     FROM bookings b
     JOIN packages p ON p.id = b.package_id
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
    remainingAmount: Number(row.remaining_amount),
    finalFileUrl: row.final_file_url,
    finalFileNote: row.final_file_note,
    segments: Array.isArray(row.segments) ? row.segments : [],
    packageName: row.package_name,
    maxSelectable: Number(row.edited_photos),
  };
}

export async function isStaffAssignedToBooking(booking, staffId) {
  if (booking.segments.some((seg) => seg && seg.staffId === staffId)) {
    return true;
  }
  const { rows } = await query(
    'SELECT 1 FROM jobs WHERE booking_id = $1 AND staff_id = $2 LIMIT 1',
    [booking.id, staffId],
  );
  return rows.length > 0;
}

export async function listPhotosByBooking(bookingId) {
  const { rows } = await query(
    `SELECT id, booking_id, url, stored_filename, mime_type, size_bytes,
            filename, caption, selected, uploaded_by, created_at
     FROM photos
     WHERE booking_id = $1
     ORDER BY created_at ASC, id ASC`,
    [bookingId],
  );
  return rows.map(toPhoto);
}

export async function findPhotoFileRecord(bookingId, photoId) {
  const { rows } = await query(
    `SELECT id, booking_id, stored_filename, mime_type, filename
     FROM photos
     WHERE booking_id = $1 AND id = $2`,
    [bookingId, photoId],
  );
  const row = rows[0];
  if (!row) return null;
  return {
    id: row.id,
    bookingId: row.booking_id,
    storedFilename: row.stored_filename,
    mimeType: row.mime_type,
    filename: row.filename,
  };
}

export async function createPhoto({
  id,
  bookingId,
  storedFilename,
  mimeType,
  sizeBytes,
  filename,
  caption,
  uploadedBy,
}) {
  const url = `/api/bookings/${bookingId}/photos/${id}/file`;
  const { rows } = await query(
    `INSERT INTO photos (
       id, booking_id, url, stored_filename, mime_type, size_bytes,
       filename, caption, selected, uploaded_by
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, FALSE, $9)
     RETURNING id, booking_id, url, stored_filename, mime_type, size_bytes,
               filename, caption, selected, uploaded_by, created_at`,
    [id, bookingId, url, storedFilename, mimeType, sizeBytes, filename, caption, uploadedBy],
  );
  return toPhoto(rows[0]);
}

export async function findPhotoIdsForBooking(bookingId) {
  const { rows } = await query('SELECT id FROM photos WHERE booking_id = $1', [bookingId]);
  return new Set(rows.map((r) => r.id));
}

export async function savePhotoSelection(bookingId, photoIds) {
  await withTransaction(async (client) => {
    await client.query('UPDATE photos SET selected = FALSE WHERE booking_id = $1', [bookingId]);
    await client.query(
      'UPDATE photos SET selected = TRUE WHERE booking_id = $1 AND id = ANY($2::text[])',
      [bookingId, photoIds],
    );
  });
}

/** R6: Hoàn thành for the booking and for the conversation it came from. */
export async function markBookingReceived(bookingId) {
  const row = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `UPDATE bookings
       SET status = 'COMPLETED', updated_at = NOW()
       WHERE id = $1
       RETURNING id, status, payment_status, final_file_url, updated_at`,
      [bookingId],
    );
    await client.query(
      `UPDATE conversations SET status = 'DONE', updated_at = NOW() WHERE booking_id = $1`,
      [bookingId],
    );
    return rows[0];
  });
  return {
    id: row.id,
    status: row.status,
    paymentStatus: row.payment_status,
    finalFileUrl: row.final_file_url,
    receivedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}
