import { query } from '../db/pool.js';

const JOB_SELECT_SQL = `
  SELECT
    j.id,
    j.booking_id,
    b.status AS booking_status,
    cu.name AS customer_name,
    p.name AS package_name,
    j.task_type,
    j.title,
    j.staff_id,
    su.name AS staff_name,
    j.date,
    j.start_time,
    j.end_time,
    j.location,
    j.notes,
    j.status,
    j.updated_at,
    COALESCE(ph.selected_count, 0)::int AS selected_photo_count,
    COALESCE(ph.preview_count, 0)::int AS preview_photo_count
  FROM jobs j
  JOIN bookings b ON b.id = j.booking_id
  JOIN users cu ON cu.id = b.customer_id
  JOIN packages p ON p.id = b.package_id
  JOIN users su ON su.id = j.staff_id
  LEFT JOIN (
    SELECT
      booking_id,
      COUNT(*) AS preview_count,
      COUNT(*) FILTER (WHERE selected = TRUE) AS selected_count
    FROM photos
    GROUP BY booking_id
  ) ph ON ph.booking_id = j.booking_id
`;

function toJob(row) {
  return {
    id: row.id,
    bookingId: row.booking_id,
    bookingStatus: row.booking_status,
    customerName: row.customer_name,
    packageName: row.package_name,
    taskType: row.task_type,
    title: row.title,
    staffId: row.staff_id,
    staffName: row.staff_name,
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    location: row.location,
    notes: row.notes,
    status: row.status,
    selectedPhotoCount: Number(row.selected_photo_count) || 0,
    previewPhotoCount: Number(row.preview_photo_count) || 0,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  };
}

export async function listJobs({ status, bookingId, staffId } = {}) {
  const conditions = [];
  const params = [];

  if (status) {
    params.push(status);
    conditions.push(`j.status = $${params.length}`);
  }
  if (bookingId) {
    params.push(bookingId);
    conditions.push(`j.booking_id = $${params.length}`);
  }
  if (staffId) {
    params.push(staffId);
    conditions.push(`j.staff_id = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await query(
    `${JOB_SELECT_SQL}
     ${whereClause}
     ORDER BY j.date ASC, j.start_time ASC, j.id ASC`,
    params,
  );
  return rows.map(toJob);
}

export async function findJobById(id) {
  const { rows } = await query(`${JOB_SELECT_SQL} WHERE j.id = $1`, [id]);
  return rows[0] ? toJob(rows[0]) : null;
}

export async function updateJob({ id, status, notes }) {
  const hasNotes = notes !== undefined;
  if (hasNotes) {
    await query(
      `UPDATE jobs
       SET status = $2, notes = $3, updated_at = NOW()
       WHERE id = $1`,
      [id, status, notes],
    );
  } else {
    await query(
      `UPDATE jobs
       SET status = $2, updated_at = NOW()
       WHERE id = $1`,
      [id, status],
    );
  }
  return findJobById(id);
}
