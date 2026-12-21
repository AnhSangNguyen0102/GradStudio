import { query } from '../db/pool.js';

// Staff members and rooms that can be put on a segment, keyed by id.
export async function loadResources() {
  const [staffRes, roomRes] = await Promise.all([
    query(
      `SELECT id, name, specialty, specialty_label
       FROM users
       WHERE role = 'staff' AND is_active = TRUE
       ORDER BY sort_order ASC, name ASC, id ASC`,
    ),
    query('SELECT id, name FROM rooms ORDER BY sort_order ASC, name ASC, id ASC'),
  ]);

  const staff = new Map(
    staffRes.rows.map((r) => [
      r.id,
      { id: r.id, name: r.name, specialty: r.specialty, specialtyLabel: r.specialty_label },
    ]),
  );
  const rooms = new Map(roomRes.rows.map((r) => [r.id, { id: r.id, name: r.name }]));
  return { staff, rooms };
}

// Every held slot on a day: staff busy blocks and the BOOKED blocks of paid bookings.
// A booking in PENDING_DEPOSIT has no rows here, so it holds nothing (R1).
export async function listBlocksForDate(date) {
  const { rows } = await query(
    `SELECT bb.id, bb.resource_type, bb.resource_id, bb.date, bb.start_time, bb.end_time,
            bb.kind, bb.booking_id, bb.label,
            COALESCE(u.name, r.name, bb.resource_id) AS resource_name
     FROM busy_blocks bb
     LEFT JOIN users u ON bb.resource_type = 'staff' AND u.id = bb.resource_id
     LEFT JOIN rooms r ON bb.resource_type = 'room' AND r.id = bb.resource_id
     WHERE bb.date = $1
     ORDER BY bb.start_time ASC, bb.resource_type ASC, bb.resource_id ASC`,
    [date],
  );
  return rows.map((row) => ({
    id: row.id,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
    resourceName: row.resource_name,
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    kind: row.kind,
    bookingId: row.booking_id,
    label: row.label,
  }));
}
