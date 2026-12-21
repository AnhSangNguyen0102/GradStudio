import crypto from 'node:crypto';
import { query } from '../db/pool.js';
import { conflict } from '../lib/http-error.js';

function toAccount(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    isActive: row.is_active,
  };
}

export async function listStudioAccounts(role) {
  if (role) {
    const { rows } = await query(
      `SELECT id, name, email, role, is_active
       FROM users
       WHERE role = $1
       ORDER BY sort_order ASC, created_at ASC, id ASC`,
      [role],
    );
    return rows.map(toAccount);
  }

  const { rows } = await query(
    `SELECT id, name, email, role, is_active
     FROM users
     WHERE role IN ('admin', 'staff')
     ORDER BY sort_order ASC, created_at ASC, id ASC`,
  );
  return rows.map(toAccount);
}

export async function createStudioAccount({ name, email, role, passwordHash }) {
  const id = `u-${crypto.randomUUID().slice(0, 8)}`;
  try {
    const { rows } = await query(
      `INSERT INTO users (id, name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, $5, TRUE)
       RETURNING id, name, email, role, is_active`,
      [id, name, email, passwordHash, role],
    );
    return toAccount(rows[0]);
  } catch (err) {
    if (err?.code === '23505') {
      throw conflict('Email này đã được sử dụng cho một tài khoản khác', 'EMAIL_TAKEN');
    }
    throw err;
  }
}

export async function getSettings() {
  const { rows } = await query(
    'SELECT opening_hours, reminder_hours_before FROM settings WHERE id = 1',
  );
  if (!rows[0]) return null;
  return {
    openingHours: rows[0].opening_hours,
    reminderHoursBefore: rows[0].reminder_hours_before,
  };
}

export async function saveSettings({ openingHours, reminderHoursBefore }) {
  const { rows } = await query(
    `INSERT INTO settings (id, opening_hours, reminder_hours_before, updated_at)
     VALUES (1, $1::jsonb, $2, NOW())
     ON CONFLICT (id) DO UPDATE
       SET opening_hours = EXCLUDED.opening_hours,
           reminder_hours_before = EXCLUDED.reminder_hours_before,
           updated_at = NOW()
     RETURNING opening_hours, reminder_hours_before`,
    [JSON.stringify(openingHours), reminderHoursBefore],
  );
  return {
    openingHours: rows[0].opening_hours,
    reminderHoursBefore: rows[0].reminder_hours_before,
  };
}
